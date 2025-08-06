<template>
  <div
    class="min-h-screen w-full bg-gradient-to-br from-red-700 to-purple-400 relative overflow-hidden flex items-center justify-center">

    <div class="stars absolute inset-0 z-0">
      <div v-for="star in stars" :key="`star-${star.id}`" class="star absolute rounded-full bg-white bg-opacity-70"
        :style="{
          width: `${star.width}px`,
          height: `${star.height}px`,
          left: `${star.left}%`,
          top: `${star.top}%`,
          animationDelay: `${star.delay}s`,
          animationDuration: `${star.duration}s`,
        }"></div>
    </div>

    <div class="floating-circles absolute inset-0 overflow-hidden z-0">
      <div v-for="circle in circles" :key="`circle-${circle.id}`"
        class="circle absolute rounded-full bg-white bg-opacity-10" :style="{
          width: `${circle.width}px`,
          height: `${circle.height}px`,
          left: `${circle.left}%`,
          top: `${circle.top}%`,
          animationDelay: `${circle.delay}s`,
          animationDuration: `${circle.duration}s`,
        }"></div>
    </div>


    <div class="relative z-10 max-w-md w-full p-4">
      <div class="bg-white bg-opacity-90 backdrop-blur-md rounded-2xl shadow-xl p-8 animate-fadeIn">
        <div class="flex justify-center">
          <div class="w-20 h-20 rounded-full overflow-hidden pulse-animation">
            <img src="../assets/logo3.png" alt="Logo-Chain" class="w-full h-full object-cover">
          </div>
        </div>

        <div class="mt-6">
          <p class="font-bold text-center text-3xl text-gray-800">เข้าสู่ระบบ</p>
        </div>

        <div class="mt-6">
          <label class="form-control w-full">
            <div class="label">
              <span class="label-text">ชื่อผู้ใช้งาน / Username</span>
            </div>
            <input v-model="username" type="text" placeholder="ชื่อผู้ใช้งาน / Username"
              class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50" />
          </label>

          <label class="form-control w-full mt-4">
            <div class="label">
              <span class="label-text">รหัสผ่าน / Password</span>
            </div>
            <input v-model="password" type="password" placeholder="รหัสผ่าน / Password"
              class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50" />
          </label>

          <div @click="login"
            class="mt-6 btn w-full bg-red-300 hover:bg-yellow-500 border-none text-gray-800 font-bold hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200">
            <p>เข้าสู่ระบบ / Login</p>
          </div>

          <div class="divider">หรือ</div>

          <div
            class="mt-2 btn w-full bg-white hover:bg-gray-100 border border-gray-200 text-black hover:shadow-md transform hover:-translate-y-1 transition-all duration-200"
            @click="goToRegister">
            <p>สมัครสมาชิก / Register</p>
          </div>

          <div
            class="mt-4 btn w-full bg-white hover:bg-gray-100 border border-gray-200 text-black hover:shadow-md transform hover:-translate-y-1 transition-all duration-200"
            @click="goToRegisterAdmin">
            <p>สมัครสมาชิกพาร์ทเนอร์ / RegisterAdmin</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'
import Swal from 'sweetalert2'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')

const stars = ref([]);
const circles = ref([]);

const login = async () => {
  if (!username.value || !password.value) {
    alert('กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน')
    return
  }

  try {
    console.log("url" , (`${import.meta.env.VITE_API_URL}/login`));
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/login`, {
      username: username.value,
      password: password.value
    })
    const userData = response.data.partner;
    if (response.data.success) {
      delete userData.profile_img;
      console.log('UserData : ', userData)
      authStore.login(userData);
      localStorage.setItem('user' , JSON.stringify(userData))
      Swal.fire({
        icon: 'success',
        title: 'เข้าสู่ระบบสำเร็จ',
      });
      username.value = ''
      password.value = ''
    }
  } catch (error) {
    if (error.response) {

      Swal.fire({
        icon: 'error',
        title: 'เข้าสู่ระบบไม่สำเร็จ',
        text: error.response?.data.message || error.message,
      });

    } else {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: error.message,
      });
    }
  }
}

const goToRegister = () => {
  router.push('/register')
}

const goToRegisterAdmin = () => {
  router.push('/registeradmin')
}

onMounted(() => {
  const usedStarPositions = [];
  const usedCirclePositions = [];

  // ฟังก์ชันสุ่มตำแหน่งโดยเว้นระยะห่างขั้นต่ำ
  function getRandomPosition(existing, minDistance = 5) {
    let left, top;
    let tries = 0;
    do {
      left = Math.random() * 100;
      top = Math.random() * 100;
      tries++;
    } while (
      existing.some(p => Math.abs(p.left - left) < minDistance && Math.abs(p.top - top) < minDistance)
      && tries < 100
    );
    return { left, top };
  }

  // สร้างดาว (100 ดวง)
  for (let i = 0; i < 100; i++) {
    const { left, top } = getRandomPosition(usedStarPositions, 3);
    usedStarPositions.push({ left, top });
    stars.value.push({
      id: i,
      width: Math.random() * 2 + 1,
      height: Math.random() * 2 + 1,
      left,
      top,
      delay: Math.random() * 8,
      duration: 5 + Math.random() * 5,
    });
  }

  for (let i = 0; i < 15; i++) {
    const size = 50 + Math.random() * 100; // สุ่มขนาดเดียว
    circles.value.push({
      id: i,
      width: size,
      height: size,
      left: Math.random() * 100,
      top: 100 + Math.random() * 50,
      delay: Math.random() * 10,
      duration: 40 + Math.random() * 25,
    });
  }

});
</script>

<style scoped>
@keyframes twinkle {
  0% {
    opacity: 0.2;
  }

  50% {
    opacity: 1;
  }

  100% {
    opacity: 0.2;
  }
}

.star {
  animation: twinkle 5s infinite;
}

@keyframes float {
  0% {
    transform: translateY(0vh) translateX(0);
  }

  100% {
    transform: translateY(-200vh) translateX(0);
  }
}

.circle {
  animation: float 60s infinite linear;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 1s ease-in-out;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 204, 0, 0.7);
  }

  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 10px rgba(255, 204, 0, 0);
  }

  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 204, 0, 0);
  }
}

.pulse-animation {
  animation: pulse 3s infinite;
}

.label {
  padding: 0.5rem 0;
}

.label-text {
  font-weight: 600;
  color: #4b5563;
}

.input,
.select,
.textarea {
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  width: 100%;
}

.input:focus,
.select:focus,
.textarea:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2);
}

.btn {
  transition: all 0.2s ease-in-out;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.divider {
  display: flex;
  align-items: center;
  margin: 1rem 0;
  color: #9ca3af;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  border-bottom: 1px solid #e5e7eb;
}

.divider::before {
  margin-right: 1rem;
}

.divider::after {
  margin-left: 1rem;
}

/* เพิ่มในส่วน style scoped */
.form-control {
  margin-bottom: 0.5rem;
  /* ปรับระยะห่างระหว่างฟิลด์ */
}

.label {
  padding: 0.25rem 0;
  /* ปรับขนาด padding ของ label */
}

.input,
.select,
.textarea {
  margin-top: 0.25rem;
  /* ปรับระยะห่างด้านบนของ input */
}

/* ปรับระยะห่างของ grid จังหวัด/อำเภอ/ตำบล */
.grid-cols-3 {
  gap: 0.5rem;
}
</style>