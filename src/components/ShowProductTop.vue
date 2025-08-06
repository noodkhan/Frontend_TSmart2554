<template>
  <div class="container mx-auto px-4 py-6 relative">
    <!-- ปุ่มเลื่อนซ้าย -->
    <button
      @click="scrollLeft"
      class="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full hover:bg-gray-100 transition-colors"
      :disabled="currentIndex === 0"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-6 w-6 text-red-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 19l-7-7 7-7"
        />
      </svg>
    </button>

    <!-- แถวCourse -->
    <div class="overflow-hidden">
      <div
        class="grid grid-flow-col auto-cols-[minmax(0,18rem)] gap-4 transition-transform duration-300"
        :style="{ transform: `translateX(-${currentIndex * 19}rem)` }"
        ref="productGrid"
      >
        <!-- กล่องCourse -->
        <div
          v-for="(product, index) in products"
          :key="index"
          class="bg-white rounded-xl overflow-hidden transition-transform duration-300 relative border border-gray-100"
        >
          <!-- แท็กCourse -->
          <div
            class="absolute top-2 right-2 bg-[#FF0000] text-white text-xs font-bold px-2 py-1 rounded-full z-10"
          >
            {{ product.tag }}
          </div>

          <!-- รูปภาพCourse -->
          <div class="h-48 overflow-hidden">
            <img
              :src="product.image"
              :alt="product.name"
              class="w-full h-full object-cover rounded-t-xl"
            />
          </div>

          <!-- รายละเอียดCourse -->
          <div class="p-2">
            <div class="flex justify-between items-start mb-1">
              <h3 class="text-lg font-semibold text-gray-800">
                {{ product.name }}
              </h3>
            </div>

            <div class="flex justify-between items-center mt-1">
              <div class="text-left">
                <p class="text-xl font-bold text-green-600">
                  ฿ {{ product.price }}
                </p>
              </div>

              <button
                class="bg-[#FF0000] hover:bg-[#CF0505FF] text-white rounded-full p-2 transition-colors duration-200"
                @click="addToCart(product)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ปุ่มเลื่อนขวา -->
    <button
      @click="scrollRight"
      class="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full hover:bg-gray-100 transition-colors"
      :disabled="currentIndex >= products.length - 5"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-6 w-6 text-red-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M9 5l7 7-7 7"
        />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref } from "vue";

const products = [
  {
    tag: "Courseขายดี",
    name: "สตอเบอรี่สดใหม่",
    price: 605,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
  {
    tag: "Courseขายดี",
    name: "กล้วยหอมทอง",
    price: 120,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
  {
    tag: "Courseขายดี",
    name: "แอปเปิ้ลฟูจิ",
    price: 450,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
  {
    tag: "Courseขายดี",
    name: "ส้มสายน้ำผึ้ง",
    price: 320,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
  {
    tag: "Courseขายดี",
    name: "องุ่นไร้เมล็ด",
    price: 280,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
  {
    tag: "Courseขายดี",
    name: "มะม่วงน้ำดอกไม้",
    price: 190,
    image:
      "https://th.bing.com/th/id/OIP.VcFhspKKVt-F-cwNXfj8WwHaE7?cb=iwc2&w=1280&h=853&rs=1&pid=ImgDetMain",
  },
];
const currentIndex = ref(0);

const scrollLeft = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
  }
};

const scrollRight = () => {
  if (currentIndex.value < products.length - 5) {
    currentIndex.value++;
  }
};

const addToCart = (product) => {
  console.log("Added to cart:", product);
};
</script>

<style scoped>
/* ซ่อน scrollbar */
.overflow-hidden {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.overflow-hidden::-webkit-scrollbar {
  display: none;
}

/* ปุ่ม disabled */
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
