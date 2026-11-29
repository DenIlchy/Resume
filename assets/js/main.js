(function () {
      var lightbox = document.getElementById('lightbox');
      var lightboxImg = document.getElementById('lightboxImg');
      var closeBtn = document.getElementById('lightboxClose');

      function open(src, alt) {
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
      function close() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        document.body.style.overflow = '';
      }

      document.querySelectorAll('.proj-media .shot img').forEach(function (img) {
        img.addEventListener('click', function (e) {
          e.stopPropagation();
          open(img.getAttribute('src'), img.getAttribute('alt'));
        });
      });

      lightbox.addEventListener('click', close);
      closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') close();
      });
    })();
