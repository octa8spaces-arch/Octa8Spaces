import emailjs from "@emailjs/browser";

// ============================================
// EMAILJS CONFIGURATION
// ============================================

const EMAILJS_SERVICE_ID =
  process.env.REACT_APP_EMAILJS_SERVICE_ID?.trim();

const EMAILJS_PUBLIC_KEY =
  process.env.REACT_APP_EMAILJS_PUBLIC_KEY?.trim();

const CONTACT_TEMPLATE_ID =
  process.env.REACT_APP_EMAILJS_CONTACT_TEMPLATE_ID?.trim();

const AUTOREPLY_TEMPLATE_ID =
  process.env.REACT_APP_EMAILJS_AUTOREPLY_TEMPLATE_ID?.trim();

// Wait between EmailJS requests (minimum 1 second)
const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

// ============================================
// SEND CONTACT EMAILS
// ============================================

export const sendContactEmails = async ({
  name,
  phone,
  email,
  service,
  message,
  sourcePage,
}) => {
  const result = {
    notificationSent: false,
    autoReplySent: false,
    autoReplySkipped: !email,
    warning: "",
  };

  // Check configuration
  const missingConfig = [
    ["Service ID", EMAILJS_SERVICE_ID],
    ["Public Key", EMAILJS_PUBLIC_KEY],
    ["Contact Template ID", CONTACT_TEMPLATE_ID],
    ["Auto-Reply Template ID", AUTOREPLY_TEMPLATE_ID],
  ]
    .filter(([, value]) => !value)
    .map(([label]) => label);

  if (missingConfig.length > 0) {
    console.error(
      "Missing EmailJS configuration:",
      missingConfig.join(", ")
    );

    result.warning =
      "Your enquiry was saved, but email notifications are not configured.";

    return result;
  }

  // Prepare common template variables
  const cleanEmail = email?.trim() || "";

  const templateParams = {
    name: name?.trim() || "Website Visitor",
    phone: phone?.trim() || "Not provided",
    email: cleanEmail || "Not provided",
    service: service?.trim() || "General Enquiry",
    message: message?.trim() || "No additional message provided.",
    source_page: sourcePage || "OCTA8 SPACES Website",
  };

  // ============================================
  // 1. SEND BUSINESS NOTIFICATION
  // ============================================

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      CONTACT_TEMPLATE_ID,
      {
        ...templateParams,
        reply_to: cleanEmail || "octa8spaces@gmail.com",
      },
      {
        publicKey: EMAILJS_PUBLIC_KEY,
      }
    );

    result.notificationSent = true;

    console.log("Business notification sent successfully.");
  } catch (error) {
    console.error(
      "Business notification failed:",
      error?.text || error
    );
  }

  // ============================================
  // 2. SEND CUSTOMER AUTO-REPLY
  // ============================================

  if (cleanEmail) {
    // EmailJS allows one request per second.
    // Wait before sending the second email.
    await wait(1200);

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        AUTOREPLY_TEMPLATE_ID,
        {
          ...templateParams,
          email: cleanEmail,
          reply_to: "octa8spaces@gmail.com",
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
        }
      );

      result.autoReplySent = true;
      result.autoReplySkipped = false;

      console.log("Customer auto-reply sent successfully.");
    } catch (error) {
      console.error(
        "Customer auto-reply failed:",
        error?.text || error
      );
    }
  }

  // ============================================
  // 3. RETURN RESULT
  // ============================================

  if (!result.notificationSent && cleanEmail && !result.autoReplySent) {
    result.warning =
      "Your enquiry was saved, but email notifications could not be sent.";
  } else if (!result.notificationSent) {
    result.warning =
      "Your enquiry was saved, but the business notification email failed.";
  } else if (cleanEmail && !result.autoReplySent) {
    result.warning =
      "Your enquiry was received, but the customer confirmation email could not be sent.";
  }

  return result;
};