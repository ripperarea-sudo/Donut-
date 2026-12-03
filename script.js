
import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendPasswordResetEmail,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

// =================================
// 1. FIREBASE CONFIGURATION
// =================================

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCYWxRW7_0qoOuosHTlSucdRUnpTEY_d0s",
  authDomain: "donut-971cb.firebaseapp.com",
  projectId: "donut-971cb",
  storageBucket: "donut-971cb.firebasestorage.app",
  messagingSenderId: "837787238556",
  appId: "1:837787238556:web:dcc464a5c73b7343a36d59",
  measurementId: "G-BN0G6W180M"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// =================================
// 2. HTML ELEMENTS
// =================================

const authPage = document.getElementById("authPage");
const dashboard = document.getElementById("dashboard");

const authForm = document.getElementById("authForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const nameGroup = document.getElementById("nameGroup");
const authOptions = document.getElementById("authOptions");

const submitBtn = document.getElementById("submitBtn");
const submitText = document.getElementById("submitText");

const authMessage = document.getElementById("authMessage");
const switchMode = document.getElementById("switchMode");
const switchLabel = document.getElementById("switchLabel");
const authSubtitle = document.getElementById("authSubtitle");

const togglePassword = document.getElementById("togglePassword");

let isRegister = false;
let currentUser = null;

// =================================
// 3. NOTIFICATION
// =================================

function notify(text) {
    const toast = document.getElementById("toast");

    toast.textContent = text;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// =================================
// 4. SWITCH LOGIN / REGISTER
// =================================

switchMode.addEventListener("click", (e) => {
    e.preventDefault();

    isRegister = !isRegister;

    authForm.reset();
    authMessage.textContent = "";

    passwordInput.type = "password";
    togglePassword.classList.replace("bx-hide", "bx-show");

    if (isRegister) {
        nameGroup.classList.remove("hidden");
        nameInput.required = true;

        authOptions.classList.add("hidden");

        submitText.textContent = "สมัครสมาชิก";
        authSubtitle.textContent = "สร้างบัญชี DONUT ของคุณ";

        switchLabel.textContent = "มีบัญชีแล้ว?";
        switchMode.textContent = "เข้าสู่ระบบ";

    } else {
        nameGroup.classList.add("hidden");
        nameInput.required = false;

        authOptions.classList.remove("hidden");

        submitText.textContent = "เข้าสู่ระบบ";
        authSubtitle.textContent = "เข้าสู่ระบบเพื่อเริ่มต้นการเดินทาง";

        switchLabel.textContent = "ยังไม่มีบัญชี?";
        switchMode.textContent = "สมัครสมาชิก";
    }
});

// =================================
// 5. SHOW / HIDE PASSWORD
// =================================

function togglePasswordVisibility() {
    const showing = passwordInput.type === "password";
    passwordInput.type = showing ? "text" : "password";
    togglePassword.classList.toggle("bx-show", !showing);
    togglePassword.classList.toggle("bx-hide", showing);
    togglePassword.setAttribute("aria-label", showing ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน");
}

togglePassword.addEventListener("click", togglePasswordVisibility);
togglePassword.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        togglePasswordVisibility();
    }
});

// =================================
// 6. LOGIN / REGISTER
// =================================

authForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const name = nameInput.value.trim();

    authMessage.textContent = "";
    authMessage.style.color = "";
    submitBtn.disabled = true;
    submitText.textContent = isRegister ? "กำลังสมัครสมาชิก..." : "กำลังเข้าสู่ระบบ...";

    try {

        const persistence = document.getElementById("remember").checked
            ? browserLocalPersistence
            : browserSessionPersistence;

        await setPersistence(auth, persistence);

        if (isRegister) {

            if (!name) {
                throw new Error("กรุณากรอกชื่อสมาชิก");
            }

            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(result.user, {
                displayName: name
            });

            notify("สมัครสมาชิก DONUT สำเร็จ!");

        } else {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            notify("เข้าสู่ระบบสำเร็จ!");

        }

    } catch (error) {

        const errors = {
            "auth/email-already-in-use": "อีเมลนี้มีบัญชีอยู่แล้ว",
            "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
            "auth/weak-password": "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
            "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
            "auth/user-not-found": "ไม่พบบัญชีผู้ใช้",
            "auth/too-many-requests": "ลองเข้าสู่ระบบมากเกินไป กรุณารอสักครู่",
            "auth/network-request-failed": "ไม่สามารถเชื่อมต่ออินเทอร์เน็ตได้",
            "auth/operation-not-allowed": "Firebase ยังไม่ได้เปิดใช้งานวิธีเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน",
            "auth/invalid-api-key": "Firebase API Key ไม่ถูกต้อง กรุณาตรวจสอบการตั้งค่า",
            "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Authentication",
            "auth/email-not-found": "ไม่พบอีเมลนี้ในระบบ"
        };

        authMessage.textContent =
            errors[error.code] || error.message;

    } finally {

        submitBtn.disabled = false;
        submitText.textContent = isRegister ? "สมัครสมาชิก" : "เข้าสู่ระบบ";

    }
});

// =================================
// 7. FORGOT PASSWORD
// =================================

document.getElementById("forgotPassword").addEventListener("click", async (e) => {

    e.preventDefault();

    const email = emailInput.value.trim();
    authMessage.style.color = "";

    if (!email) {
        authMessage.textContent = "กรุณากรอกอีเมลก่อน";
        return;
    }

    try {

        await sendPasswordResetEmail(auth, email);

        authMessage.style.color = "#86efac";
        authMessage.textContent = "ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมลแล้ว";

    } catch (error) {

        authMessage.style.color = "#fca5a5";
        authMessage.textContent =
            error.code === "auth/unauthorized-domain"
                ? "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Authentication"
                : "ส่งอีเมลไม่สำเร็จ กรุณาตรวจสอบอีเมลและการตั้งค่า Firebase";

    }
});

// =================================
// 8. CHANGE PAGE
// =================================

function openPage(page) {

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.add("hidden");
    });

    const target = document.getElementById(page + "Page");

    if (!target) return;

    target.classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    const titles = {
        home: "หน้าหลัก",
        profile: "โปรไฟล์ของฉัน",
        activity: "กิจกรรมของฉัน",
        settings: "ตั้งค่า"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "DONUT";
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.go);
    });
});

// =================================
// 9. SHOW MEMBER DASHBOARD
// =================================

function showDashboard(user) {

    currentUser = user;

    authPage.classList.add("hidden");
    dashboard.classList.remove("hidden");

    const name = user.displayName || "สมาชิก DONUT";

    document.getElementById("welcomeName").textContent = name;
    document.getElementById("sideName").textContent = name;

    document.getElementById("profileName").textContent = name;

    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("detailName").textContent = name;
    document.getElementById("detailEmail").textContent = user.email;

    const date = user.metadata.creationTime
        ? new Date(user.metadata.creationTime).toLocaleDateString("th-TH", {
            day: "numeric",
            month: "long",
            year: "numeric"
        })
        : "-";

    document.getElementById("joinDate").textContent = date;
    document.getElementById("detailDate").textContent = date;

    openPage("home");
    renderTasks();
}

// =================================
// 10. AUTHENTICATION STATE
// =================================

onAuthStateChanged(auth, (user) => {

    if (user) {
        showDashboard(user);

    } else {
        currentUser = null;

        dashboard.classList.add("hidden");
        authPage.classList.remove("hidden");

        openPage("home");
    }
});

// =================================
// 11. LOGOUT
// =================================

async function logout() {

    if (!currentUser) return;

    try {

        await signOut(auth);

        authForm.reset();
        authMessage.textContent = "";
        authMessage.style.color = "";

        isRegister = false;
        passwordInput.type = "password";
        togglePassword.classList.remove("bx-hide");
        togglePassword.classList.add("bx-show");

        nameGroup.classList.add("hidden");
        nameInput.required = false;
        authOptions.classList.remove("hidden");

        submitText.textContent = "เข้าสู่ระบบ";
        authSubtitle.textContent = "เข้าสู่ระบบเพื่อเริ่มต้นการเดินทาง";

        switchLabel.textContent = "ยังไม่มีบัญชี?";
        switchMode.textContent = "สมัครสมาชิก";

        notify("ออกจากระบบเรียบร้อยแล้ว");

    } catch (error) {
        notify("ออกจากระบบไม่สำเร็จ");
    }
}

document.getElementById("logoutBtn").addEventListener("click", logout);
document.getElementById("settingLogout").addEventListener("click", logout);

// =================================
// 12. THEME SWITCH
// =================================

function toggleTheme() {

    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");

    localStorage.setItem("donutTheme", light ? "light" : "dark");

    document.querySelector("#themeBtn i").className =
        light ? "bx bx-moon" : "bx bx-sun";
}

if (localStorage.getItem("donutTheme") === "light") {
    document.body.classList.add("light");
    document.querySelector("#themeBtn i").className = "bx bx-moon";
}

document.getElementById("themeBtn").addEventListener("click", toggleTheme);
document.getElementById("settingThemeBtn").addEventListener("click", toggleTheme);

// =================================
// 13. EDIT PROFILE NAME
// =================================

document.getElementById("editNameBtn").addEventListener("click", async () => {

    if (!currentUser) return;

    const newName = prompt("กรอกชื่อสมาชิกใหม่:");

    if (!newName || !newName.trim()) return;

    try {

        await updateProfile(currentUser, {
            displayName: newName.trim()
        });

        await currentUser.reload();

        showDashboard(auth.currentUser);
        notify("เปลี่ยนชื่อสำเร็จ!");

    } catch (error) {
        notify("เปลี่ยนชื่อไม่สำเร็จ");
    }
});

// =================================
// 14. PERSONAL TASK LIST
// =================================

function taskStorageKey() {
    return currentUser
        ? "donutTasks_" + currentUser.uid
        : null;
}

function getTasks() {

    const key = taskStorageKey();

    if (!key) return [];

    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveTasks(tasks) {
    const key = taskStorageKey();

    if (key) {
        localStorage.setItem(key, JSON.stringify(tasks));
    }
}

function renderTasks() {

    const list = document.getElementById("taskList");

    if (!currentUser) return;

    const tasks = getTasks();

    list.innerHTML = "";

    if (tasks.length === 0) {

        list.innerHTML =
            '<p class="empty">ยังไม่มีกิจกรรม เริ่มเพิ่มรายการแรกของคุณได้เลย!</p>';

        return;
    }

    tasks.forEach((task, index) => {

        const row = document.createElement("div");

        row.className = "task-row" + (task.done ? " done" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            const updated = getTasks();
            updated[index].done = checkbox.checked;
            saveTasks(updated);
            renderTasks();
        });

        const text = document.createElement("span");
        text.textContent = task.text;

        const remove = document.createElement("button");
        remove.innerHTML = '<i class="bx bx-trash"></i>';
        remove.title = "ลบกิจกรรม";

        remove.addEventListener("click", () => {
            const updated = getTasks();
            updated.splice(index, 1);
            saveTasks(updated);
            renderTasks();
        });

        row.append(checkbox, text, remove);
        list.appendChild(row);
    });
}

document.getElementById("addTask").addEventListener("click", () => {

    if (!currentUser) return;

    const input = document.getElementById("taskInput");
    const text = input.value.trim();

    if (!text) {
        notify("กรุณากรอกกิจกรรมก่อน");
        return;
    }

    const tasks = getTasks();

    tasks.push({
        text: text,
        done: false
    });

    saveTasks(tasks);

    input.value = "";

    renderTasks();
    notify("เพิ่มกิจกรรมเรียบร้อย!");
});

document.getElementById("taskInput").addEventListener("keydown", (e) => {

    if (e.key === "Enter") {
        document.getElementById("addTask").click();
    }

});
