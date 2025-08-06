<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'; // Added computed
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue'
import { Search, ChevronDown, ChevronUp, HelpCircle, LifeBuoy } from 'lucide-vue-next'; // Import Lucide icons

// Reactive variable to control the visibility of FAQ answers
const activeFaq = ref(null); // Stores the index of the currently open FAQ item
const userRole = ref(null);

// Reactive state for the current theme, read directly from localStorage.
const theme = ref(localStorage.getItem('theme') || 'light');

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');

// Dummy FAQ data (questions and answers are now objects for localization)
const faqs = ref([
  {
    question: {
      en: 'How do I create a new account?',
      th: 'ฉันจะสร้างบัญชีใหม่ได้อย่างไร?'
    },
    answer: {
      en: 'To create a new account, click on the "Sign Up" button in the top right corner of the page and follow the on-screen instructions. You will need to provide a valid email address and create a password. Ensure your password is at least 8 characters long and includes a mix of uppercase, lowercase, numbers, and symbols for strong security.',
      th: 'หากต้องการสร้างบัญชีใหม่ ให้คลิกที่ปุ่ม "สมัครสมาชิก" ที่มุมขวาบนของหน้า และทำตามคำแนะนำบนหน้าจอ คุณจะต้องระบุที่อยู่อีเมลที่ถูกต้องและสร้างรหัสผ่าน ตรวจสอบให้แน่ใจว่ารหัสผ่านของคุณมีความยาวอย่างน้อย 8 ตัวอักษร และประกอบด้วยตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก ตัวเลข และสัญลักษณ์ผสมกันเพื่อความปลอดภัยที่แข็งแกร่ง'
    }
  },
  {
    question: {
      en: 'What payment methods do you accept?',
      th: 'คุณรับวิธีการชำระเงินแบบใดบ้าง?'
    },
    answer: {
      en: 'We accept major credit cards (Visa, MasterCard, American Express), PayPal, and secure bank transfers for subscription and course purchases. Specific options may vary by region and are displayed during the checkout process. All transactions are encrypted for your security.',
      th: 'เรารับบัตรเครดิตหลักๆ (Visa, MasterCard, American Express), PayPal และการโอนเงินผ่านธนาคารที่ปลอดภัยสำหรับการสมัครสมาชิกและการซื้อคอร์สเรียน ตัวเลือกเฉพาะอาจแตกต่างกันไปตามภูมิภาคและจะแสดงขึ้นระหว่างขั้นตอนการชำระเงิน ธุรกรรมทั้งหมดจะถูกเข้ารหัสเพื่อความปลอดภัยของคุณ'
    }
  },
  {
    question: {
      en: 'How can I reset my password?',
      th: 'ฉันจะรีเซ็ตรหัสผ่านได้อย่างไร?'
    },
    answer: {
      en: 'If you forgot your password, go to the login page and click on the "Forgot Password?" link. Enter your registered email address, and we will send you a secure link to reset your password. If you do not receive the email within a few minutes, please check your spam folder.',
      th: 'หากคุณลืมรหัสผ่าน ให้ไปที่หน้าเข้าสู่ระบบและคลิกที่ลิงก์ "ลืมรหัสผ่าน?" ป้อนที่อยู่อีเมลที่คุณลงทะเบียนไว้ แล้วเราจะส่งลิงก์ที่ปลอดภัยเพื่อรีเซ็ตรหัสผ่านของคุณ หากคุณไม่ได้รับอีเมลภายในไม่กี่นาที โปรดตรวจสอบโฟลเดอร์สแปมของคุณ'
    }
  },
  {
    question: {
      en: 'Is there a free trial available?',
      th: 'มีช่วงทดลองใช้ฟรีหรือไม่?'
    },
    answer: {
      en: 'Yes, we offer a 14-day free trial for new users to explore our premium features and a selection of our exclusive courses. No credit card is required to start your trial, and you can cancel anytime before the trial ends without being charged.',
      th: 'ใช่ เรามีช่วงทดลองใช้ฟรี 14 วันสำหรับผู้ใช้ใหม่เพื่อสำรวจคุณสมบัติพรีเมียมของเราและคอร์สเรียนพิเศษที่เลือกไว้ ไม่ต้องใช้บัตรเครดิตในการเริ่มต้นทดลองใช้ และคุณสามารถยกเลิกได้ทุกเมื่อก่อนสิ้นสุดช่วงทดลองใช้โดยไม่มีค่าใช้จ่าย'
    }
  },
  {
    question: {
      en: 'How do I contact customer support?',
      th: 'ฉันจะติดต่อฝ่ายสนับสนุนลูกค้าได้อย่างไร?'
    },
    answer: {
      en: 'You can reach our dedicated customer support team via email at support@pcelemac.com for general inquiries, or by using the contact form on our "Contact Us" page for urgent matters. Our support hours are Monday to Friday, 9 AM - 5 PM EST, and we aim to respond within 24 business hours.',
      th: 'คุณสามารถติดต่อทีมสนับสนุนลูกค้าของเราได้ทางอีเมลที่ support@pcelemac.com สำหรับคำถามทั่วไป หรือใช้แบบฟอร์มการติดต่อในหน้า "ติดต่อเรา" สำหรับเรื่องเร่งด่วน เวลาทำการของฝ่ายสนับสนุนคือ วันจันทร์ถึงวันศุกร์ เวลา 9.00 น. - 17.00 น. ตามเวลา EST และเรามุ่งมั่นที่จะตอบกลับภายใน 24 ชั่วโมงทำการ'
    }
  },
  {
    question: {
      en: 'Can I access courses on mobile devices?',
      th: 'ฉันสามารถเข้าถึงคอร์สเรียนบนอุปกรณ์มือถือได้หรือไม่?'
    },
    answer: {
      en: 'Absolutely! Our platform is fully responsive and optimized for mobile devices. You can access all courses and features seamlessly on your smartphone or tablet through your web browser, ensuring learning on the go.',
      th: 'แน่นอน! แพลตฟอร์มของเราตอบสนองได้เต็มที่และปรับให้เหมาะสมกับอุปกรณ์มือถือ คุณสามารถเข้าถึงคอร์สเรียนและคุณสมบัติทั้งหมดได้อย่างราบรื่นบนสมาร์ทโฟนหรือแท็บเล็ตผ่านเว็บเบราว์เซอร์ของคุณ เพื่อให้มั่นใจว่าสามารถเรียนรู้ได้ทุกที่ทุกเวลา'
    }
  },
  {
    question: {
      en: 'How often are new courses added?',
      th: 'มีการเพิ่มคอร์สเรียนใหม่บ่อยแค่ไหน?'
    },
    answer: {
      en: 'We are constantly updating our content library. New courses and modules are typically added on a monthly basis, ensuring you always have access to the latest information and skills in your field of interest.',
      th: 'เราอัปเดตไลบรารีเนื้อหาของเราอย่างต่อเนื่อง คอร์สเรียนและโมดูลใหม่จะถูกเพิ่มเป็นประจำทุกเดือน เพื่อให้แน่ใจว่าคุณจะสามารถเข้าถึงข้อมูลและทักษะล่าสุดในสาขาที่คุณสนใจได้เสมอ'
    }
  }
]);

// Function to toggle FAQ answer visibility
const toggleFaq = (index) => {
  activeFaq.value = activeFag.value === index ? null : index;
};

// Reactive variable for search query
const searchQuery = ref('');

// Computed property for filtered FAQs based on search query
const filteredFaqs = computed(() => { // Changed to computed
  const query = searchQuery.value.toLowerCase().trim();
  if (query) {
    return faqs.value.filter(faq =>
      faq.question.en.toLowerCase().includes(query) ||
      faq.question.th.toLowerCase().includes(query) ||
      faq.answer.en.toLowerCase().includes(query) ||
      faq.answer.th.toLowerCase().includes(query)
    );
  } else {
    return faqs.value; // Show all if search is empty
  }
});

// Watch for changes in localStorage 'theme' to reactively update background in this component
onMounted(() => {
  // Initial application of lang attribute to document element on mount
  document.documentElement.lang = lang.value;

  // Get user role from localStorage
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser && parsedUser.role) {
        userRole.value = parsedUser.role;
      } else {
        console.warn('User data found in localStorage but no role property.');
      }
    } else {
      console.warn('No user data found in localStorage.');
    }
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error);
    userRole.value = null; // Ensure role is null on error
  }
});

onUnmounted(() => {
});

// Watch for changes in the 'theme' ref and update documentElement class accordingly
watch(theme, (newTheme) => {
  document.documentElement.classList.toggle('dark', newTheme === 'dark');
}, { immediate: true }); // 'immediate: true' ensures it runs on initial load

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });
</script>

<template>

  <component :is="userRole === 'admin' ? AdminNavbarLayouts : PartnerNavbarLayouts">
    <div :class="['min-h-screen font-sans antialiased py-12 px-4 sm:px-6 lg:px-8', theme === 'light' ? 'bg-gray-50' : 'bg-gray-900']">
      <div :class="['max-w-4xl mx-auto rounded-3xl shadow-2xl overflow-hidden p-8 md:p-10 transform transition-all duration-300 hover:scale-[1.01]', theme === 'light' ? 'bg-white' : 'bg-gray-800']">

        <header class="text-center mb-10">
          <div class="flex flex-col items-center mb-4">
            <h1 :class="['text-4xl sm:text-5xl font-extrabold mb-2 leading-tight', theme === 'light' ? 'text-gray-900' : 'text-white']">
              {{ isThai ? 'ศูนย์ช่วยเหลือ' : 'Help Center' }}
            </h1>
          </div>
          <p :class="['text-lg max-w-2xl mx-auto', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
            {{ isThai ? 'ค้นหาคำตอบสำหรับคำถามที่พบบ่อย หรือติดต่อทีมสนับสนุนของเรา' : 'Find answers to frequently asked questions, or contact our support team.' }}
          </p>
        </header>

        <section class="mb-12">
          <div class="relative max-w-xl mx-auto">
            <input
              type="text"
              v-model="searchQuery"
              :placeholder="isThai ? 'ค้นหาคำถาม, หัวข้อ, ฯลฯ' : 'Search questions, topics, etc.'"
              :class="['w-full pl-12 pr-4 py-3 border rounded-full shadow-sm text-lg transition-all duration-200',
                theme === 'light' ? 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 bg-white' : 'border-gray-600 focus:ring-indigo-400 focus:border-indigo-400 text-white bg-gray-700']"
            />
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search :class="['h-6 w-6', theme === 'light' ? 'text-gray-400' : 'text-gray-300']" />
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 :class="['text-3xl font-bold mb-6 border-b-4 pb-3', theme === 'light' ? 'text-gray-800 border-indigo-500' : 'text-white border-indigo-400']">
            {{ isThai ? 'คำถามที่พบบ่อย' : 'Frequently Asked Questions' }}
          </h2>
          <div class="space-y-4">
            <div v-if="filteredFaqs.length === 0" :class="['text-center py-6 text-lg', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
              {{ isThai ? 'ไม่พบผลลัพธ์สำหรับ' : 'No results found for' }} "{{ searchQuery }}" {{ isThai ? 'กรุณาลองใช้คำค้นหาอื่น' : 'Please try another search term.' }}
            </div>
            <div v-for="(faq, index) in filteredFaqs" :key="index"
              :class="['rounded-xl shadow-md overflow-hidden transition-all duration-300',
                theme === 'light' ? 'bg-gray-50 hover:bg-gray-100' : 'bg-gray-700 hover:bg-gray-600']">
              <button
                @click="toggleFaq(index)"
                :class="['flex justify-between items-center w-full text-left p-5 focus:outline-none transition-colors duration-200',
                  theme === 'light' ? 'text-gray-800' : 'text-white']"
              >
                <span class="text-lg font-semibold">{{ isThai ? faq.question.th : faq.question.en }}</span>
                <component :is="activeFaq === index ? ChevronUp : ChevronDown"
                  :class="['w-6 h-6 transform transition-transform duration-300', theme === 'light' ? 'text-indigo-600' : 'text-indigo-300']" />
              </button>
              <div
                v-show="activeFaq === index"
                :class="['px-5 pb-5 pt-2 leading-relaxed border-t', theme === 'light' ? 'text-black border-gray-200' : 'text-gray-300 border-gray-600']"
              >
                {{ isThai ? faq.answer.th : faq.answer.en }}
              </div>
            </div>
          </div>
        </section>

        <section :class="['text-center rounded-2xl p-8 shadow-inner', theme === 'light' ? 'bg-indigo-50' : 'bg-gray-700']">
          <h2 :class="['text-3xl font-bold mb-4', theme === 'light' ? 'text-gray-800' : 'text-white']">
            {{ isThai ? 'ต้องการความช่วยเหลือเพิ่มเติมหรือไม่?' : 'Need More Help?' }}
          </h2>
          <p :class="['text-lg mb-6', theme === 'light' ? 'text-black' : 'text-gray-300']">
            {{ isThai ? 'หากคุณไม่พบคำตอบที่ต้องการ ทีมสนับสนุนของเราพร้อมให้ความช่วยเหลือ' : 'If you didn\'t find the answer you\'re looking for, our support team is here to help.' }}
          </p>
          <a href="/contact"
            class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-md text-white bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 transform hover:-translate-y-0.5">
            <LifeBuoy class="w-5 h-5 mr-2" />
            {{ isThai ? 'ติดต่อฝ่ายสนับสนุน' : 'Contact Support' }}
          </a>
        </section>

      </div>
    </div>
  </component>
</template>

<style scoped>
/* Animation for the help icon */
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}
</style>
