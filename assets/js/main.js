// Mobile menu toggle
const menuToggle = document.getElementById('mobile-menu');
const nav = document.querySelector('.navbar nav');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    nav.classList.toggle('active');
  });
} else {
  console.warn("Mobile menu toggle: required elements (#mobile-menu or .navbar nav) not found.");
}
