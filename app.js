// Firebase SDK imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.3/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc } 
  from "https://www.gstatic.com/firebasejs/10.12.3/firebase-firestore.js";

// 🔑 Firebase Config (Console မှာ Copy လုပ်ပါ)
const firebaseConfig = {
  apiKey: "AIzaSyAXfKbMEyhAtsbrTuYuH64af0xCEwH_q3o",
  authDomain: "appointme-f97d6.firebaseapp.com",
  projectId: "appointme-f97d6",
  storageBucket: "appointme-f97d6.firebasestorage.app",
  messagingSenderId: "491736955787",
  appId: "1:491736955787:web:165a26835a5e4b14760d8e",
  measurementId: "G-3PFX4KHVVV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const bookingForm = document.getElementById("bookingForm");
const queueDiv = document.getElementById("queue");

// Real-time listener for queue
const q = collection(db, "appointments");
onSnapshot(q, (snapshot) => {
  queueDiv.innerHTML = "";
  snapshot.forEach((docItem) => {
    let data = docItem.data();
    let div = document.createElement("div");
    div.className = "queue-item";
    div.innerHTML = `<span>${data.queueNo} - ${data.name} (${data.time})</span>
                     <button onclick="removeQueue('${docItem.id}')">Remove</button>`;
    queueDiv.appendChild(div);
  });
});

// Submit booking
bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("name").value;
  let phone = document.getElementById("phone").value;
  let date = document.getElementById("date").value;
  let time = document.getElementById("time").value;

  await addDoc(collection(db, "appointments"), {
    name, phone, date, time,
    queueNo: "Q" + Date.now()
  });

  bookingForm.reset();
  alert("Appointment booked successfully!");
});

// Remove queue
window.removeQueue = async (id) => {
  await deleteDoc(doc(db, "appointments", id));
};
const functions = require("firebase-functions");
const nodemailer = require("nodemailer");

const gmailEmail = functions.config().gmail.email;
const gmailPassword = functions.config().gmail.password;

const mailTransport = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmailEmail,
    pass: gmailPassword,
  },
});

exports.sendEmailNotification = functions.firestore
  .document("appointments/{docId}")
  .onCreate(async (snap, context) => {
    const appointment = snap.data();

    const mailOptions = {
      from: gmailEmail,
      to: "your-admin-isaaclk99@gmail.com", // Admin email here
      subject: "📅 New Appointment",
      text: `New appointment booked!\n\nName: ${appointment.name}\nTime: ${appointment.time}\nPhone: ${appointment.phone}`,
    };

    try {
      await mailTransport.sendMail(mailOptions);
      console.log("✅ Email sent:", appointment.name);
    } catch (error) {
      console.error("❌ Error sending email:", error);
    }

    return null;
  });