
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-storage.js";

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
const storage = getStorage(app);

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
        settings: "ตั้งค่า",
        iphone18: "iPhone 18 Pro Max"
    };
    if (page === "iphone18") {
        const frame = document.getElementById("iphone18Frame");
        if (frame && !frame.dataset.loaded) {
            frame.src = "./index18.html";
            frame.dataset.loaded = "true";
        }
    }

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
    loadProfileAppearance(user);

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
// 14. PROFILE PHOTO, COVER AND FRAME
// =================================
const avatarNodes = ["profileAvatar", "sideAvatar", "topAvatar", "homeAvatar"]
    .map(id => document.getElementById(id)).filter(Boolean);
const photoInput = document.getElementById("profilePhotoInput");
const coverInput = document.getElementById("profileCoverInput");
const frameSelect = document.getElementById("avatarFrameSelect");
const profileCover = document.getElementById("profileCover");

function userSettingKey(key) {
    return currentUser ? `donut_${key}_${currentUser.uid}` : null;
}
function applyAvatarPhoto(url) {
    avatarNodes.forEach(node => {
        const img = node.querySelector(".avatar-image");
        const fallback = node.querySelector(".avatar-fallback");
        if (!img) return;
        if (url) {
            img.src = url;
            img.style.display = "block";
            node.classList.add("has-photo");
            if (fallback) fallback.style.display = "none";
        } else {
            img.removeAttribute("src");
            img.style.display = "none";
            node.classList.remove("has-photo");
            if (fallback) fallback.style.display = "";
        }
    });
}
function applyAvatarFrame(frame) {
    const allowed = ["neon", "gold", "ice", "galaxy"];
    const selected = allowed.includes(frame) ? frame : "neon";
    avatarNodes.forEach(node => {
        node.classList.remove(...allowed.map(x => `frame-${x}`));
        node.classList.add(`frame-${selected}`);
    });
    if (frameSelect) frameSelect.value = selected;
}
function applyCover(url) {
    if (!profileCover) return;
    profileCover.style.backgroundImage = url ? `linear-gradient(#0002,#0004), url("${url}")` : "";
    profileCover.classList.toggle("has-cover", !!url);
}
async function resizeImage(file, maxWidth, maxHeight, quality=0.86) {
    if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("รองรับเฉพาะไฟล์ PNG, JPG หรือ WEBP");
    if (file.size > 8 * 1024 * 1024) throw new Error("ไฟล์ต้องมีขนาดไม่เกิน 8 MB");
    const image = await createImageBitmap(file);
    const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close?.();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob) throw new Error("แปลงรูปไม่สำเร็จ");
    return blob;
}
async function saveProfileImage(file, kind) {
    if (!currentUser) throw new Error("กรุณาเข้าสู่ระบบก่อน");
    const isCover = kind === "cover";
    const blob = await resizeImage(file, isCover ? 1600 : 640, isCover ? 650 : 640);
    const path = `profile-media/${currentUser.uid}/${kind}.webp`;
    const target = storageRef(storage, path);
    await uploadBytes(target, blob, { contentType: "image/webp", cacheControl: "public,max-age=3600" });
    const url = await getDownloadURL(target);
    if (isCover) {
        localStorage.setItem(userSettingKey("cover"), url);
        applyCover(url);
    } else {
        await updateProfile(currentUser, { photoURL: url });
        await currentUser.reload();
        currentUser = auth.currentUser;
        applyAvatarPhoto(url);
    }
    return url;
}
if (photoInput) photoInput.addEventListener("change", async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    const label = document.querySelector('label[for="profilePhotoInput"]');
    try {
        if (label) label.textContent = "กำลังบันทึกรูป...";
        await saveProfileImage(file, "avatar");
        notify("เปลี่ยนรูปโปรไฟล์สำเร็จ");
    } catch (error) {
        console.error("Profile photo upload:", error);
        notify(error.code === "storage/unauthorized" ? "Firebase Storage ปฏิเสธการบันทึก โปรดตรวจสอบ Storage Rules" : (error.message || "อัปโหลดรูปไม่สำเร็จ"));
    } finally {
        photoInput.value = "";
        if (label) label.innerHTML = "<i class='bx bx-image-add'></i> เลือกรูปโปรไฟล์";
    }
});
if (coverInput) coverInput.addEventListener("change", async () => {
    const file = coverInput.files?.[0];
    if (!file) return;
    const label = document.querySelector('label[for="profileCoverInput"]');
    try {
        if (label) label.textContent = "กำลังบันทึก...";
        await saveProfileImage(file, "cover");
        notify("เปลี่ยนภาพหน้าปกสำเร็จ");
    } catch (error) {
        console.error("Profile cover upload:", error);
        notify(error.code === "storage/unauthorized" ? "Firebase Storage ปฏิเสธการบันทึก โปรดตรวจสอบ Storage Rules" : (error.message || "อัปโหลดหน้าปกไม่สำเร็จ"));
    } finally {
        coverInput.value = "";
        if (label) label.innerHTML = "<i class='bx bx-image-add'></i> เปลี่ยนหน้าปก";
    }
});
if (frameSelect) frameSelect.addEventListener("change", () => {
    const frame = frameSelect.value;
    applyAvatarFrame(frame);
    if (currentUser) localStorage.setItem(userSettingKey("avatarFrame"), frame);
    notify("เปลี่ยนกรอบโปรไฟล์แล้ว");
});
function loadProfileAppearance(user) {
    applyAvatarPhoto(user.photoURL || "");
    applyAvatarFrame(localStorage.getItem(`donut_avatarFrame_${user.uid}`) || "neon");
    applyCover(localStorage.getItem(`donut_cover_${user.uid}`) || "");
}

// =================================
// 15. PERSONAL TASK LIST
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
