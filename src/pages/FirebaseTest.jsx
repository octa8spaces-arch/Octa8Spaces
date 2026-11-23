
import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import { collection, getDocs } from "firebase/firestore";

function FirebaseTest() {
  const [status, setStatus] = useState("Connecting to Firebase...");

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocs(collection(db, "projects"));
        setStatus("Firebase Firestore Connected Successfully!");
      } catch (error) {
        console.error("Firebase error:", error);
        setStatus("Connection failed: " + error.message);
      }
    };

    testConnection();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-10 rounded-2xl shadow-lg text-center">
        <h1 className="text-2xl font-bold mb-4">
          OCTA8 SPACES
        </h1>

        <p className="text-gray-600">{status}</p>
      </div>
    </div>
  );
}

export default FirebaseTest;
