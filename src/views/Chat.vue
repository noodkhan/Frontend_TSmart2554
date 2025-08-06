<template>
    <div class="flex h-screen relative">
        <!-- แสดง username ที่ล็อกอิน -->
        <div class="absolute top-2 right-4 text-sm text-gray-600">
            👤 เข้าสู่ระบบในชื่อ: <span class="font-semibold text-blue-600">{{ currentUsername }}</span>
        </div>

        <!-- Sidebar รายชื่อ -->
        <div class="w-64 border-r p-4 bg-gray-100">
            <h2 class="font-bold mb-2">👥 รายชื่อ</h2>
            <ul>
                <li v-for="user in users" :key="user.partnerId" @click="selectUser(user)" :class="[
                    'cursor-pointer p-2 rounded',
                    selectedUser?.partnerId === user.partnerId ? 'bg-blue-100' : ''
                ]">
                    {{ user.username || user.fullName || 'ไม่ระบุชื่อ' }}
                </li>
            </ul>
        </div>

        <!-- ส่วนแชท -->
        <div class="flex-1 p-4">
            <h1 class="text-xl font-bold mb-4">
                💬 Chat with: {{ selectedUser?.username || selectedUser?.fullName || '...' }}
            </h1>

            <div class="border p-4 h-96 overflow-y-auto bg-white rounded shadow chat-messages">
                <div v-for="(msg, index) in messages" :key="index" class="mb-2">
                    <span class="font-semibold"
                        :class="msg.senderId === currentUserId ? 'text-blue-600' : 'text-black'">
                        {{
                            msg.senderId === currentUserId
                                ? currentUsername
                                : selectedUser?.username || selectedUser?.fullName || 'ไม่ระบุชื่อ'
                        }}:
                    </span>
                    {{ msg.text }}
                </div>
            </div>

            <div class="mt-4 flex gap-2">
                <input v-model="message" @keydown.enter="sendMessage" :disabled="!selectedUser"
                    placeholder="พิมพ์ข้อความ" class="border px-4 py-2 flex-1 rounded" />
                <button @click="sendMessage" :disabled="!selectedUser" class="bg-blue-500 text-white px-4 py-2 rounded">
                    ส่ง
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from "vue";
import axios from "axios";
import { socket } from "../socket";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();

const currentUserId = computed(() => auth.user.partnerId);
const currentUsername = computed(() => auth.user.username);

const users = ref([]);
const selectedUser = ref(null);
const messages = ref([]);
const message = ref("");

const baseUrl = import.meta.env.VITE_API_URL;

async function fetchUsers() {
    try {
        const res = await axios.get(`${baseUrl}/chat/user/list`, {
            params: { currentPartnerId: currentUserId.value },
        });
        if (res.data.success) {
            users.value = res.data.partners;
        } else {
            console.warn("⚠️ ไม่สำเร็จ:", res.data);
        }
    } catch (error) {
        console.error("❌ โหลดรายชื่อผิดพลาด:", error);
    }
}

// ฟังก์ชันโหลดประวัติแชท
async function fetchChatHistory() {
    if (!selectedUser.value) return;

    try {
        const res = await axios.get(`${baseUrl}/chat/history`, {
            params: {
                user1: currentUserId.value,
                user2: selectedUser.value.partnerId
            }
        });

        if (res.data.success) {
            messages.value = res.data.messages;
            scrollToBottom();
        }
    } catch (error) {
        console.error("❌ โหลดประวัติแชทผิดพลาด:", error);
    }
}

function scrollToBottom() {
    nextTick(() => {
        const chatBox = document.querySelector(".chat-messages");
        if (chatBox) {
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    });
}

function selectUser(user) {
    selectedUser.value = user;
    messages.value = [];

    // โหลดประวัติแชทเมื่อเลือกผู้ใช้
    fetchChatHistory();

    const roomName = [currentUserId.value, user.partnerId].sort().join("_");
    socket.emit("join", roomName);
    console.log(`🧩 join ห้องแชท: ${roomName}`);
}

async function sendMessage() {
    if (!message.value.trim() || !selectedUser.value) return;

    const data = {
        senderId: currentUserId.value,
        receiverId: selectedUser.value.partnerId,
        text: message.value,
        timestamp: new Date(),
    };

    try {
        // เพิ่มข้อความไปที่ UI ทันที (optimistic update)
        scrollToBottom();

        // ส่งผ่าน Socket.IO เท่านั้น (ไม่ใช้ REST API)
        socket.emit("send_message", data);
        message.value = "";
    } catch (error) {
        console.error("❌ การส่งข้อความผิดพลาด:", error);
        // ถ้ามีข้อผิดพลาด ให้เอาข้อความออกจาก UI
        messages.value = messages.value.filter(m => m.timestamp !== data.timestamp);
    }
}

onMounted(() => {
    auth.initializeAuth();
    fetchUsers();

    if (!socket.connected) {
        socket.connect();
    }

    socket.on("connect", () => {
        console.log("✅ Socket connected! ID:", socket.id);
        if (currentUserId.value) {
            socket.emit("join", currentUserId.value);
        }
    });

    socket.on("connect_error", (err) => {
        console.error("❌ Connection error:", err.message);
    });

    // รับข้อความจาก server
    socket.on("receive_message", (data) => {
        console.log("📥 รับข้อความ:", data);

        // เช็คว่าเป็นคู่สนทนาเดียวกันถึงจะแสดงข้อความ
        if (
            (data.senderId === currentUserId.value &&
                data.receiverId === selectedUser.value?.partnerId) ||
            (data.senderId === selectedUser.value?.partnerId &&
                data.receiverId === currentUserId.value)
        ) {
            messages.value.push(data);
            scrollToBottom();
        }
    });
});

onUnmounted(() => {
    socket.off("receive_message");
    console.log("👋 ออกจาก component");
});
</script>