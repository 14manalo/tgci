/**
 * TGCI Shared Footer Component
 *
 * Injects the site footer into <div id="footer"></div>.
 * Works the same way as components/navbar.js — just drop
 * <div id="footer"></div> where the footer should appear and
 * include this script.
 *
 * Usage: <script src="components/footer.js"></script>
 */

document.addEventListener("DOMContentLoaded", function () {
  var placeholder = document.getElementById("footer");
  if (!placeholder) return;

  placeholder.innerHTML =
    '<footer class="site-footer">' +
      '<div class="footer-grid">' +
        '<div class="footer-brand">' +
          '<h3>The Three Are One God Church</h3>' +
          '<p>' +
            'A Christ-centered family dedicated to loving God, loving people, ' +
            'and serving communities through worship, discipleship, and ministry.' +
          '</p>' +
          '<div class="socials">' +
            '<a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>' +
            '<a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>' +
            '<a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>' +
          '</div>' +
        '</div>' +

        '<div class="footer-col">' +
          '<h4>Quick Links</h4>' +
          '<a href="index.html">Home</a>' +
          '<a href="aboutus.html">About Us</a>' +
          '<a href="branches.html">Branches</a>' +
          '<a href="ministries.html">Ministries</a>' +
          '<a href="events.html">Events</a>' +
        '</div>' +

        '<div class="footer-col">' +
          '<h4>Connect</h4>' +
          '<a href="get-involved.html">Get Involved</a>' +
          '<a href="prayer.html">Prayer Request</a>' +
          '<a href="contact.html">Contact Us</a>' +
          '<a href="branches.html">Find a Branch</a>' +
        '</div>' +

        '<div class="footer-col">' +
          '<h4>Service Info</h4>' +
          '<p>Sunday Worship</p>' +
          '<p>9:00 AM &amp; 11:00 AM</p>' +
          '<p>Midweek Fellowship</p>' +
          '<p>Wednesday 5:00 PM</p>' +
        '</div>' +
      '</div>' +

      '<div class="footer-bottom">' +
        '<p>&copy; 2026 The Three Are One God Church. All rights reserved.</p>' +
      '</div>' +
    '</footer>';
});
