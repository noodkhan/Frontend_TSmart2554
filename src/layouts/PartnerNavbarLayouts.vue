<script setup>

import { ref, onMounted } from 'vue';
import QRCode from 'qrcode';
import { QrCode, LogOut, Download, Mail } from 'lucide-vue-next'; // Still need all icons

// Reactive reference for the QR Code URL
const currentQrCodeUrl = ref("");

// State variables for the canvas element
const qrCodeCanvasRef = ref(null);

// Function to generate the QR code
const generateQrCode = async () => {
  if (!currentQrCodeUrl.value) {
    console.warn("QR Code URL is not set. Cannot generate QR code.");
    return;
  }

  if (qrCodeCanvasRef.value && typeof QRCode !== 'undefined') {
    console.log("Generating QR Code for:", currentQrCodeUrl.value);
    try {
      await QRCode.toCanvas(qrCodeCanvasRef.value, currentQrCodeUrl.value, { width: 200 });
      console.log('QR Code generated successfully.');
    } catch (err) {
      console.error('Failed to generate QR code on canvas:', err);
      console.error('QR Code generation failed. Please check console for details.');
    }
  } else {
    console.warn('Cannot generate QR code: Canvas ref or QRCode library not ready.');
  }
};

// Function to handle logoff
const handleLogoff = () => {
  localStorage.clear();
  console.log('Local storage cleared. Logging off.');
  window.location.replace('/');
};

// Function to save the QR code as an image
const saveQrCodeAsImage = () => {
  if (qrCodeCanvasRef.value) {
    const canvas = qrCodeCanvasRef.value;
    const dataUrl = canvas.toDataURL('image/png');

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'user_profile_qrcode.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    console.log('QR Code image download initiated.');
  } else {
    console.warn('QR Code canvas not available for download.');
  }
};

// Function to send the QR code URL via email (using mailto link)
const sendQrCodeEmail = () => {
  if (!currentQrCodeUrl.value) {
    console.warn('No QR Code URL to send in email.');
    alert('Cannot send email: QR Code URL not available.');
    return;
  }

  const subject = encodeURIComponent('Your User Profile QR Code');
  const body = encodeURIComponent(`Hello,\n\nHere is the QR code link for your user profile:\n\n${currentQrCodeUrl.value}\n\nScan this QR code to quickly access your profile.\n\nBest regards,\nYour App Team`);

  const mailtoLink = `mailto:?subject=${subject}&body=${body}`;

  window.location.href = mailtoLink;
  console.log('Email client opened with QR Code URL.');
};

// --- Lifecycle Hook ---
onMounted(() => {

  let userId = null;
  const userString = localStorage.getItem('user');

  if (!userString) {
    console.warn("No 'user' item found in local storage.");
    return;
  }

  if (userString) {
    try {
      const user = JSON.parse(userString);
      if (user && user._id) {
        userId = user._id;
      } else {
        console.warn("User object in local storage does not contain an '_id' property.");
      }
    } catch (e) {
      console.error("Failed to parse 'user' from local storage:", e);
    }
  } else {
    console.warn("'user' item not found in local storage.");
  }

  if (userId) {
    currentQrCodeUrl.value = `${import.meta.env.VITE_API_URL}/members/profile/${userId}`;
    generateQrCode();
  } else {
    console.error("Could not retrieve user ID from local storage. QR code cannot be generated.");
    currentQrCodeUrl.value = "User ID not found";
    const ctx = qrCodeCanvasRef.value?.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, qrCodeCanvasRef.value.width, qrCodeCanvasRef.value.height);
    }
  }

});
</script>


<template>
  <div class="min-h-screen font-inter flex flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-100 to-gray-200 text-gray-900">
    <div class="max-w-md mx-auto rounded-3xl shadow-2xl overflow-hidden ring-1 bg-white ring-gray-300 p-6 sm:p-8 text-center">

      <div class="bg-gradient-to-r from-purple-700 to-orange-900 p-4 sm:p-6 text-white rounded-t-2xl mb-6">
        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">QR Code โปรไฟล์ผู้ใช้</h1>
      </div>

      <h2 class="text-xl font-bold mb-6 flex items-center justify-center text-gray-800">
        <QrCode class="w-6 h-6 mr-3 text-orange-400" /> สแกนโปรไฟล์ผู้ใช้
      </h2>

      <div class="p-4 inline-block rounded-lg shadow-inner-lg bg-gray-100">
        <canvas ref="qrCodeCanvasRef" class="w-48 h-48 border-4 border-orange-600 rounded-lg shadow-md"></canvas>
      </div>

      <p class="text-sm mt-4 max-w-xs mx-auto text-gray-600">
        สแกน QR Code นี้เพื่อเข้าถึงโปรไฟล์ของผู้ใช้
      </p>

      <p class="text-xs mt-2 italic text-gray-700">
        (QR Code ชี้ไปที่: <strong>{{ currentQrCodeUrl }}</strong>)
      </p>

      <div class="mt-8 flex justify-center space-x-4 mb-4">
        <button
          @click="saveQrCodeAsImage"
          class="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 text-sm sm:text-base"
        >
          <Download class="w-5 h-5 sm:w-4 sm:h-4 mr-2" /> บันทึกรูปภาพ
        </button>

        <button
          @click="sendQrCodeEmail"
          class="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 text-sm sm:text-base"
        >
          <Mail class="w-5 h-5 sm:w-4 sm:h-4 mr-2" /> ส่งอีเมล
        </button>
      </div>

      <button
        @click="handleLogoff"
        class="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center justify-center mx-auto focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 text-base"
      >
        <LogOut class="w-5 h-5 mr-2" /> ออกจากระบบ
      </button>

    </div>
  </div>
</template>

<style>
body {
  /* Ensure a default background for the app */
  background-color: #e2e8f0; /* Light gray-blue */
}
</style>