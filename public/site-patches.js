(() => {
  const REPLACEMENT_TITLE = 'Admin VA';
  const ORIGINAL_TITLE = 'General Virtual Assistant';
  const PROFILE_IMAGE = '/profile.png';
  const DRIVE_PREVIEW = 'https://drive.google.com/file/d/1PuXcdoh64xQb2nZTFx2UVf3ZjJ1G1ckQ/preview';
  const PROFILE_ALT = 'Cyril Ace profile photo';

  const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim().toLowerCase();

  function replaceTextNodes(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.includes(ORIGINAL_TITLE)) continue;
      node.nodeValue = node.nodeValue.replaceAll(ORIGINAL_TITLE, REPLACEMENT_TITLE);
    }
  }

  function candidateTextElements() {
    return Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span,div,strong,b'))
      .filter((el) => {
        const text = normalize(el.textContent);
        if (!text) return false;
        if (el.closest('nav, header, footer')) return false;
        return true;
      });
  }

  function findTargetElement(possibleTexts) {
    const texts = possibleTexts.map(normalize);
    const elements = candidateTextElements();

    for (const exact of texts) {
      const hit = elements.find((el) => normalize(el.textContent) === exact);
      if (hit) return hit;
    }

    for (const partial of texts) {
      const hit = elements.find((el) => normalize(el.textContent).includes(partial));
      if (hit) return hit;
    }

    return null;
  }

  function getSectionContainer(element) {
    if (!element) return null;
    return (
      element.closest('section') ||
      element.closest('article') ||
      element.closest('[role="region"]') ||
      element.closest('main > div') ||
      element.parentElement ||
      null
    );
  }

  function upsertProfileImage() {
    if (document.querySelector('[data-ace-profile="true"]')) return true;

    const heading = findTargetElement(['profile', 'about me', 'about']);
    const section = getSectionContainer(heading);
    if (!section) return false;

    let image = section.querySelector('img:not([data-ace-role="icon"]):not([src*="logo"]):not([src*="icon"])');

    if (image) {
      image.src = PROFILE_IMAGE;
      image.alt = PROFILE_ALT;
      image.setAttribute('data-ace-profile', 'true');
      image.classList.add('ace-profile-photo');
      if (!image.parentElement.classList.contains('ace-profile-photo-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'ace-profile-photo-wrapper';
        image.parentNode.insertBefore(wrapper, image);
        wrapper.appendChild(image);
      }
      return true;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'ace-profile-photo-wrapper';
    wrapper.setAttribute('data-ace-profile', 'true');

    image = document.createElement('img');
    image.src = PROFILE_IMAGE;
    image.alt = PROFILE_ALT;
    image.className = 'ace-profile-photo';
    image.setAttribute('data-ace-profile', 'true');
    wrapper.appendChild(image);

    if (heading && heading.parentNode) {
      heading.insertAdjacentElement('afterend', wrapper);
    } else {
      section.insertBefore(wrapper, section.firstChild);
    }

    return true;
  }

  function createVideoWrapper() {
    const wrapper = document.createElement('div');
    wrapper.className = 'ace-video-wrapper';
    wrapper.setAttribute('data-ace-video', 'true');

    const frame = document.createElement('iframe');
    frame.className = 'ace-video-frame';
    frame.src = DRIVE_PREVIEW;
    frame.allow = 'autoplay';
    frame.allowFullscreen = true;
    frame.setAttribute('data-ace-video', 'true');
    frame.setAttribute('title', 'Cyril Ace intro video');

    wrapper.appendChild(frame);
    return wrapper;
  }

  function upsertVideo() {
    if (document.querySelector('[data-ace-video="true"]')) return true;

    const heading = findTargetElement(['video intro', 'intro video', 'video']);
    const section = getSectionContainer(heading);
    if (!section) return false;

    const existingFrame = section.querySelector('iframe');
    if (existingFrame) {
      existingFrame.src = DRIVE_PREVIEW;
      existingFrame.allow = 'autoplay';
      existingFrame.allowFullscreen = true;
      existingFrame.setAttribute('data-ace-video', 'true');
      existingFrame.classList.add('ace-video-frame');
      if (!existingFrame.parentElement.classList.contains('ace-video-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'ace-video-wrapper';
        wrapper.setAttribute('data-ace-video', 'true');
        existingFrame.parentNode.insertBefore(wrapper, existingFrame);
        wrapper.appendChild(existingFrame);
      }
      return true;
    }

    const wrapper = createVideoWrapper();
    if (heading && heading.parentNode) {
      heading.insertAdjacentElement('afterend', wrapper);
    } else {
      section.appendChild(wrapper);
    }

    return true;
  }

  function runPatches() {
    replaceTextNodes();
    upsertProfileImage();
    upsertVideo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runPatches, { once: true });
  } else {
    runPatches();
  }

  let attempts = 0;
  const interval = setInterval(() => {
    runPatches();
    attempts += 1;
    if (
      attempts > 40 ||
      (document.querySelector('[data-ace-profile="true"]') && document.querySelector('[data-ace-video="true"]'))
    ) {
      clearInterval(interval);
    }
  }, 500);

  const observer = new MutationObserver(() => {
    replaceTextNodes();
    upsertProfileImage();
    upsertVideo();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  });
})();
