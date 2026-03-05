document.addEventListener("DOMContentLoaded", function () {

    const menuToggle = document.querySelector(".menu-toggle");
    const mobileNav = document.querySelector(".mobile-nav");
    const closeMenu = document.querySelector(".close-menu");
    const overlay = document.querySelector(".mobile-overlay");

    function openMenu() {
        mobileNav.hidden = false;
        overlay.style.display = "block";
        menuToggle.setAttribute("aria-expanded", "true");
    }
Z
    function closeMenuFunction() {
        mobileNav.hidden = true;
        overlay.style.display = "none";
        menuToggle.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", openMenu);
    closeMenu.addEventListener("click", closeMenuFunction);
    overlay.addEventListener("click", closeMenuFunction);

});