<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
    <PartnerNavbarLayouts>
      <!-- Header Section -->
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 class="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              จัดการCourse
            </h2>
            <p class="text-gray-600 mt-2">จัดการCourseและคลังCourseของคุณ</p>
          </div>
          <button @click="showAddModal = true"
            class="group relative overflow-hidden bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3">
            <div
              class="absolute inset-0 bg-white opacity-20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700">
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 relative z-10" viewBox="0 0 20 20"
              fill="currentColor">
              <path fill-rule="evenodd"
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                clip-rule="evenodd" />
            </svg>
            <span class="relative z-10 font-medium">เพิ่มCourseใหม่</span>
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div
          class="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">รวมCourseทั้งหมด</p>
              <p class="text-2xl font-bold text-gray-900">{{ products.length }}</p>
            </div>
            <div class="bg-blue-100 rounded-full p-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>

        <div
          class="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Courseคงเหลือทั้งหมด</p>
              <p class="text-2xl font-bold text-green-600">{{ totalStock }}</p>
            </div>
            <div class="bg-green-100 rounded-full p-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z">
                </path>
              </svg>
            </div>
          </div>
        </div>

      </div>

      <!-- Product Table -->
      <div class="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
          <h3 class="text-lg font-semibold text-gray-800">รายการCourse</h3>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col"
                  class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  รูปCourse
                </th>
                <th scope="col"
                  class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ชื่อCourse
                </th>
                <th scope="col"
                  class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  หมวดหมู่
                </th>
                <th scope="col"
                  class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  จำนวน
                </th>
                <th scope="col"
                  class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  สถานะยืนยันจาก ADMIN
                </th>
                <th scope="col"
                  class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  การจัดการ
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="product in products" :key="product.id" class="hover:bg-gray-50 transition-colors duration-200">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex-shrink-0 h-12 w-12">
                    <img v-if="product.image" class="h-12 w-12 rounded-xl object-cover shadow-sm ring-2 ring-gray-200"
                      :src="product.image" :alt="product.name" />
                    <div v-else
                      class="h-12 w-12 rounded-xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <svg class="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z">
                        </path>
                      </svg>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-semibold text-gray-900">
                    {{ product.name }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border border-emerald-200">
                    {{ product.category }}
                  </span>
                </td>

                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <span class="text-sm font-medium text-gray-900">{{ product.stock }}</span>
                    <span class="text-sm text-gray-500 ml-1">ชิ้น</span>
                  </div>
                </td>

                <td class="px-6 py-4 flex justify-center whitespace-nowrap">
                  <div class="py-2 text-sm font-semibold text-gray-900 text-center w-32 rounded-md" :class="{
                  'bg-yellow-200 text-yellow-700': product.statusRequest === 'รอยืนยัน',
                  'bg-green-200': product.statusRequest === 'ยืนยันแล้ว',
                  'bg-red-200': product.statusRequest === 'ไม่ยืนยัน'
                }">
                    {{ product.statusRequest }}
                  </div>
                </td>

                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end space-x-2">
                    <button @click="openDetailModal(product)"
                      class="inline-flex items-center justify-center w-8 h-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      title="รายละเอียด">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z"
                          clip-rule="evenodd" />
                      </svg>
                    </button>
                    <button @click="openEditModal(product)"
                      class="inline-flex items-center justify-center w-8 h-8 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-all duration-200"
                      title="แก้ไข">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button @click="confirmDelete(product)"
                      class="inline-flex items-center justify-center w-8 h-8 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200"
                      title="ลบ">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd"
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                          clip-rule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="products.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">ไม่มีCourse</h3>
          <p class="mt-1 text-sm text-gray-500">เริ่มต้นด้วยการเพิ่มCourseแรกของคุณ</p>
          <div class="mt-6">
            <button @click="showAddModal = true"
              class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700">
              เพิ่มCourse
            </button>
          </div>
        </div>
      </div>

      <!-- Add Product Modal Component -->
      <AddProductModal :show="showAddModal" @close="showAddModal = false" @submit="addProduct" />

      <!-- Edit Product Modal -->
      <div v-if="showEditModal"
        class="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div
          class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 scale-100 max-h-[90vh] overflow-y-auto">
          <div class="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-2xl">
            <div class="flex justify-between items-center">
              <div class="flex items-center space-x-3">
                <div class="bg-blue-100 rounded-full p-2">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z">
                    </path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-semibold text-gray-900">แก้ไขCourse</h3>
                  <p class="text-sm text-gray-600">ปรับปรุงข้อมูลCourseของคุณ</p>
                </div>
              </div>
              <button @click="closeEditModal"
                class="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-2 transition-all duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <form @submit.prevent="submitEditForm" class="px-6 py-6">
            <div class="space-y-6">
              <!-- Product Image -->
              <div class="space-y-4">
                <label class="block text-sm font-semibold text-black">รูปภาพCourse</label>
                <div class=" items-center space-x-6">
                  <div class="flex justify-center">
                    <img v-if="editForm.imagePreview || editForm.image" :src="editForm.imagePreview || editForm.image"
                      :alt="editForm.name" class="h-32 w-32 object-cover rounded-2xl shadow-lg ring-4 ring-gray-200" />
                    <div v-else
                      class="h-32 w-32 rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center shadow-lg">
                      <svg class="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z">
                        </path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex justify-center mt-5">
                <div class="flex justify-center">
                  <div class="">
                    <input type="file" ref="editImageInput" accept="image/*" @change="handleEditImageUpload"
                      class="hidden" />

                    <div class="flex justify-center">
                      <button type="button" @click="$refs.editImageInput.click()"
                        class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-black bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200">
                        <svg class="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
                        </svg>
                        เปลี่ยนรูปภาพ
                      </button>
                    </div>

                    <div>
                      <p class="mt-2 text-xs text-gray-500">PNG, JPG, GIF ขนาดไม่เกิน 10MB</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Product Name -->
              <div>
                <label for="edit-name" class="block text-sm font-semibold text-black mb-2">
                  ชื่อCourse <span class="text-red-500">*</span>
                </label>
                <input id="edit-name" v-model="editForm.name" type="text" required
                  class="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="กรอกชื่อCourse" />
              </div>

              <!-- Product Category -->
              <div>

                <label for="edit-category" class="block text-sm font-semibold text-black mb-2">
                  หมวดหมู่Course <span class="text-red-500">*</span>
                </label>
                <select v-model="editForm.category"
                  class="shadow appearance-none border rounded w-full py-2 px-3 text-black leading-tight focus:outline-none focus:shadow-outline"
                  required>
                  <option disabled value="">-- กรุณาเลือกหมวดหมู่ --</option>
                  <option v-for="type in typeProducts" :key="type._id" :value="type.name">
                    {{ type.name }}
                  </option>
                </select>
              </div>

              <div class="divider"></div>

              <div>
                <p class="text-center text-2xl font-semibold">ราคา</p>


                <div class="grid grid-cols-3 gap-3">
                  <div>
                    <label for="edit-stock" class="block text-sm font-semibold text-black mb-2">
                      ราคา (บาท) <span class="text-red-500">*</span>
                    </label>
                    <input id="edit-stock" v-model.number="editForm.priceBeforeVat" type="number" min="0" required
                      class="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="" />
                  </div>

                  <div>
                    <label for="edit-vatAmount" class="block text-sm font-semibold text-black mb-2">
                      VAT 7% <span class="text-red-500">*</span>
                    </label>
                    <input id="edit-vatAmount" :value="vatAmount" type="number" min="0" disabled
                      class="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="" />
                  </div>

                  <div>
                    <label for="edit-sellingPrice" class="block text-sm font-semibold text-black mb-2">
                      ราคารวม VAT 7% <span class="text-red-500">*</span>
                    </label>
                    <input id="edit-sellingPrice" :value="sellingPrice" type="number" min="0" disabled
                      class="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="" />
                  </div>
                </div>

              </div>

              <div class="divider"></div>

              <!-- Product Description -->
              <div>
                <label for="edit-description" class="block text-sm font-semibold text-black mb-2">
                  รายละเอียดCourse
                </label>
                <textarea id="edit-description" v-model="editForm.description" rows="4"
                  class="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
                  placeholder="กรอกรายละเอียดCourse (ไม่บังคับ)"></textarea>
              </div>
            </div>

            <!-- Form Actions -->
            <div class="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
              <button type="button" @click="closeEditModal"
                class="px-6 py-3 border border-gray-300 text-black bg-white rounded-xl hover:bg-gray-50 hover:border-gray-400 font-medium transition-all duration-200 shadow-sm">
                ยกเลิก
              </button>
              <button type="submit" :disabled="isSubmitting"
                class="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">
                <span v-if="isSubmitting" class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                    </path>
                  </svg>
                  กำลังบันทึก...
                </span>
                <span v-else>บันทึกการแก้ไข</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Detail Modal -->
      <div v-if="showDetailModal"
        class="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-100">
          <div class="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-2xl">
            <div class="flex justify-between items-center">
              <h3 class="text-xl font-semibold text-gray-900">รายละเอียดCourse</h3>
              <button @click="showDetailModal = false"
                class="text-gray-400 hover:text-gray-600 transition-colors duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <div class="px-6 py-6">
            <div class="flex justify-center mb-6">
              <div class="relative">
                <img v-if="selectedProduct.image" :src="selectedProduct.image" :alt="selectedProduct.name"
                  class="h-48 w-48 object-cover rounded-2xl shadow-lg ring-4 ring-gray-200" />
                <div v-else
                  class="h-48 w-48 rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center shadow-lg">
                  <svg class="w-16 h-16 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z">
                    </path>
                  </svg>
                </div>
              </div>
            </div>

            <div class="space-y-4">
              <div class="bg-gray-50 rounded-xl p-4">
                <h4 class="text-sm font-semibold text-gray-600 mb-2">ชื่อCourse</h4>
                <p class="text-lg font-medium text-gray-900">{{ selectedProduct.name }}</p>
              </div>

              <div class="bg-gray-50 rounded-xl p-4">
                <h4 class="text-sm font-semibold text-gray-600 mb-2">หมวดหมู่</h4>
                <span
                  class="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border border-emerald-200">
                  {{ selectedProduct.category }}
                </span>
              </div>

              <div class="bg-gray-50 rounded-xl p-4">
                <h4 class="text-sm font-semibold text-gray-600 mb-2">จำนวนคงเหลือ</h4>
                <div class="flex items-center">
                  <span class="text-2xl font-bold text-gray-900">{{ selectedProduct.stock }}</span>
                  <span class="text-gray-600 ml-2">ชิ้น</span>
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <div class="flex justify-end">
              <button @click="showDetailModal = false"
                class="px-6 py-2 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5">
                ปิด
              </button>
            </div>
          </div>
        </div>
      </div>
    </PartnerNavbarLayouts>
  </div>
</template>

<script setup>
import PartnerNavbarLayouts from "../../layouts/PartnerNavbarLayouts.vue";
import AddProductModal from "../../components/AddProduct.vue";
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import Swal from "sweetalert2";

const products = ref([])
const typeProducts = ref([])

const totalStock = computed(() => {
  return products.value.reduce((total, product) => total + (product.stock || 0), 0);
});

const fetchProducts = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/product`);
    console.log('res', res.data)
    products.value = res.data;
  } catch (err) {
    console.error(err);
    Swal.fire({
      title: 'ผิดพลาด',
      text: 'ไม่สามารถโหลดข้อมูลได้',
      icon: 'error',
      confirmButtonColor: '#ef4444'
    });
  }
};

const fetchTypeProducts = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/dataset/typeproduct`);
    typeProducts.value = res.data;
  } catch (err) {
    console.error(err);
    Swal.fire('ผิดพลาด', 'ไม่สามารถโหลดข้อมูลได้', 'error');
  }
};

const showAddModal = ref(false);
const showDetailModal = ref(false);
const showEditModal = ref(false)
const selectProductEdit = ref({})
const selectedProduct = ref({});
const isSubmitting = ref(false);

// Edit form data
const editForm = ref({
  name: '',
  category: '',
  stock: 0,
  description: '',
  image: '',
  imagePreview: null,
  imageFile: null
});

function openDetailModal(product) {
  selectedProduct.value = product;
  showDetailModal.value = true;
}

function openEditModal(product) {
  selectProductEdit.value = product;
  editForm.value = {
    name: product.name || '',
    category: product.category || '',
    description: product.description || '',
    image: product.image || '',
    priceBeforeVat: product.priceBeforeVat || 0,
    imagePreview: null,
    imageFile: null
  };
  console.log('Edit product:', product);
  showEditModal.value = true;
}

function closeEditModal() {
  showEditModal.value = false;
  // Reset form
  editForm.value = {
    name: '',
    category: '',
    description: '',
    priceBeforeVat: '',
    image: '',
    imagePreview: null,
    imageFile: null
  };
}

function handleEditImageUpload(event) {
  const file = event.target.files[0];
  if (file) {
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire({
        title: 'ไฟล์ใหญ่เกินไป',
        text: 'ขนาดไฟล์ต้องไม่เกิน 10MB',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      Swal.fire({
        title: 'ไฟล์ไม่ถูกต้อง',
        text: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
      return;
    }

    editForm.value.imageFile = file;

    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      editForm.value.imagePreview = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

async function submitEditForm() {
  const payload = {
    name: editForm.value.name,
    category: editForm.value.category,
    description: editForm.value.description,
    priceBeforeVat: editForm.value.priceBeforeVat,
    vatAmount: vatAmount.value,
    sellingPrice: sellingPrice.value
  };

  console.log('payload: ', payload);

  if (isSubmitting.value) return;

  try {
    isSubmitting.value = true;

    const response = await axios.put(
      `${import.meta.env.VITE_API_URL}/product/${selectProductEdit.value._id}`,
      payload // no need for headers if JSON
    );

    if (response.status === 200) {
      Swal.fire({
        title: 'แก้ไขสำเร็จ',
        text: 'ข้อมูลCourseถูกแก้ไขเรียบร้อยแล้ว',
        icon: 'success',
        confirmButtonColor: '#10b981'
      });

      closeEditModal();
      await fetchProducts(); // Refresh the product list
    }
  } catch (error) {
    console.error('Error updating product:', error);
    Swal.fire({
      title: 'ผิดพลาด',
      text: error.response?.data?.message || 'ไม่สามารถแก้ไขCourseได้',
      icon: 'error',
      confirmButtonColor: '#ef4444'
    });
  } finally {
    isSubmitting.value = false;
  }
}


async function addProduct(productData) {
  await fetchProducts()
  showAddModal.value = false;
}

async function confirmDelete(product) {
  const result = await Swal.fire({
    title: 'ยืนยันการลบ',
    text: `คุณแน่ใจหรือไม่ว่าต้องการลบCourse "${product.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'ลบ',
    cancelButtonText: 'ยกเลิก',
    reverseButtons: true
  });

  if (result.isConfirmed) {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/product/${product._id}`);
      Swal.fire({
        title: 'ลบสำเร็จ',
        text: 'Courseถูกลบแล้ว',
        icon: 'success',
        confirmButtonColor: '#10b981'
      });
      await fetchProducts();
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: 'ผิดพลาด',
        text: 'ไม่สามารถลบCourseได้',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
    }
  }
}

const vatAmount = computed(() => {
  return (editForm.value.priceBeforeVat * 0.07).toFixed(2);
});

const sellingPrice = computed(() => {
  return (editForm.value.priceBeforeVat * 1.07).toFixed(2);
});

onMounted(async () => {
  await fetchProducts()
  await fetchTypeProducts()
})
</script>