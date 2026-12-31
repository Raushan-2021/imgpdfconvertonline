
"use strict";

// TOOLORA - 8 WORKING TOOLS

document.addEventListener("DOMContentLoaded", function () {

  // Common functions
  function get(id) {
    return document.getElementById(id);
  }

  function result(id, message) {
    const el = get(id);
    if (!el) return;
    el.style.display = "block";
    el.innerHTML = message;
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bytes(size) {
    return size < 1024
      ? size + " B"
      : size < 1048576
        ? (size / 1024).toFixed(2) + " KB"
        : (size / 1048576).toFixed(2) + " MB";
  }

  // 1. IMAGE COMPRESSOR
  window.compressImage = async function () {
    const file = get("compressFile")?.files[0];
    if (!file) return alert("Image select karo.");

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = async function () {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      canvas.getContext("2d").drawImage(img, 0, 0);

      const quality = Number(get("compressQuality")?.value || 70) / 100;
      const format = get("compressFormat")?.value || "image/jpeg";

      canvas.toBlob(blob => {
        if (!blob) return alert("Compression failed.");

        result("compressResult",
          "Original: " + bytes(file.size) +
          "<br>New size: " + bytes(blob.size) +
          "<br>Compression complete!"
        );

        download(blob, "toolora-compressed.jpg");
        URL.revokeObjectURL(url);
      }, format, quality);
    };

    img.onerror = () => alert("Image load nahi hui.");
    img.src = url;
  };

  // 2. IMAGE RESIZER
  window.resizeImage = async function () {
    const file = get("resizeFile")?.files[0];
    if (!file) return alert("Image select karo.");

    const width = Number(get("resizeWidth")?.value);
    const height = Number(get("resizeHeight")?.value);

    if (!width || !height || width > 12000 || height > 12000) {
      return alert("Valid width aur height enter karo.");
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      canvas.getContext("2d").drawImage(img, 0, 0, width, height);

      canvas.toBlob(blob => {
        if (!blob) return alert("Resize failed.");
        result("resizeResult", "Image resized: " + width + " × " + height);
        download(blob, "toolora-resized.png");
        URL.revokeObjectURL(url);
      }, "image/png");
    };

    img.onerror = () => alert("Image load nahi hui.");
    img.src = url;
  };

  // 3. PDF MERGER
  window.mergePDF = async function () {
    if (!window.PDFLib) {
      return alert("PDF library load nahi hui. Internet check karo.");
    }

    const files = get("mergeFiles")?.files;
    if (!files || files.length < 2) {
      return alert("Kam se kam 2 PDF select karo.");
    }

    try {
      const merged = await PDFLib.PDFDocument.create();

      for (const file of files) {
        const pdf = await PDFLib.PDFDocument.load(
          await file.arrayBuffer()
        );

        const pages = await merged.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(page => merged.addPage(page));
      }

      const data = await merged.save();
      const blob = new Blob([data], { type: "application/pdf" });

      download(blob, "toolora-merged.pdf");
      result("mergeResult", "PDF successfully merged!");
    } catch (error) {
      alert("PDF merge failed: " + error.message);
    }
  };

  // 4. PDF SPLITTER
  window.splitPDF = async function () {
    if (!window.PDFLib) {
      return alert("PDF library load nahi hui. Internet check karo.");
    }

    const file = get("splitFile")?.files[0];
    if (!file) return alert("PDF select karo.");

    const start = Number(get("splitStart")?.value);
    const end = Number(get("splitEnd")?.value);

    try {
      const source = await PDFLib.PDFDocument.load(
        await file.arrayBuffer()
      );

      const total = source.getPageCount();

      if (!Number.isInteger(start) || !Number.isInteger(end) ||
          start < 1 || end < start || end > total) {
        return alert("Valid page range 1 se " + total + " tak hai.");
      }

      const output = await PDFLib.PDFDocument.create();
      const indices = Array.from(
        { length: end - start + 1 },
        (_, i) => start - 1 + i
      );

      const pages = await output.copyPages(source, indices);
      pages.forEach(page => output.addPage(page));

      const data = await output.save();
      const blob = new Blob([data], { type: "application/pdf" });

      download(blob, "toolora-split.pdf");
      result("splitResult", "PDF pages extracted successfully!");
    } catch (error) {
      alert("PDF split failed: " + error.message);
    }
  };

  // 5. WORD COUNTER
  function updateWords() {
    const text = get("wordText")?.value || "";
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    if (get("wordCount")) get("wordCount").textContent = words;
    if (get("charCount")) get("charCount").textContent = [...text].length;
    if (get("sentenceCount")) {
      get("sentenceCount").textContent =
        (text.match(/[.!?]+/g) || []).length;
    }
    if (get("readingTime")) {
      get("readingTime").textContent =
        words ? Math.ceil(words / 200) + " min" : "0 min";
    }
  }

  get("wordText")?.addEventListener("input", updateWords);

  window.clearWordText = function () {
    if (get("wordText")) get("wordText").value = "";
    updateWords();
  };

  window.copyWordText = async function () {
    const text = get("wordText")?.value || "";
    if (!text) return alert("Text enter karo.");

    try {
      await navigator.clipboard.writeText(text);
      alert("Text copied!");
    } catch {
      alert("Text manually copy karo.");
    }
  };

  // 6. QR CODE GENERATOR
  window.generateQR = function () {
    if (!window.QRCode) {
      return alert("QR library load nahi hui.");
    }

    const text = get("qrText")?.value.trim();
    if (!text) return alert("Text ya URL enter karo.");

    const size = Number(get("qrSize")?.value || 200);
    const output = get("qrOutput");

    output.innerHTML = "";

    new QRCode(output, {
      text: text,
      width: size,
      height: size,
      correctLevel: QRCode.CorrectLevel.M
    });

    if (get("qrDownload")) get("qrDownload").hidden = false;
  };

  window.downloadQR = function () {
    const output = get("qrOutput");
    const canvas = output?.querySelector("canvas");

    if (!canvas) return alert("Pehle QR generate karo.");

    canvas.toBlob(blob => {
      if (blob) download(blob, "toolora-qr.png");
    });
  };

  // 7. AGE CALCULATOR
  window.calculateAge = function () {
    const value = get("birthDate")?.value;
    if (!value) return alert("Date of birth select karo.");

    const [y, m, d] = value.split("-").map(Number);
    const today = new Date();
    const dob = new Date(y, m - 1, d);

    if (
      dob.getFullYear() !== y ||
      dob.getMonth() !== m - 1 ||
      dob.getDate() !== d ||
      dob > today
    ) {
      return alert("Valid past date select karo.");
    }

    let years = today.getFullYear() - y;
    let months = today.getMonth() - (m - 1);
    let days = today.getDate() - d;

    if (days < 0) {
      months--;
      days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    result("ageResult",
      "<h3>Your Age</h3>" +
      "<div class='age-display'>" +
      "<div><strong>" + years + "</strong><span>Years</span></div>" +
      "<div><strong>" + months + "</strong><span>Months</span></div>" +
      "<div><strong>" + days + "</strong><span>Days</span></div>" +
      "</div>"
    );
  };

  // 8. TEXT CASE CONVERTER
  window.convertCase = function (type) {
    const input = get("caseText")?.value || "";
    if (!input.trim()) return alert("Text enter karo.");

    let output = input;

    if (type === "upper") output = input.toUpperCase();
    if (type === "lower") output = input.toLowerCase();

    if (type === "title") {
      output = input.toLowerCase().replace(
        /(^|[\s.!?]+)([\p{L}\p{N}])/gu,
        (match, sep, char) => sep + char.toUpperCase()
      );
    }

    if (type === "sentence") {
      output = input.toLowerCase().replace(
        /(^\s*|[.!?]\s+)([\p{L}])/gu,
        (match, sep, char) => sep + char.toUpperCase()
      );
    }

    if (get("caseOutput")) get("caseOutput").value = output;
  };

  window.copyCaseText = async function () {
    const text = get("caseOutput")?.value || "";
    if (!text) return alert("Pehle text convert karo.");

    try {
      await navigator.clipboard.writeText(text);
      alert("Converted text copied!");
    } catch {
      alert("Text manually copy karo.");
    }
  };

  // DARK MODE
  get("themeBtn")?.addEventListener("click", function () {
    document.body.classList.toggle("dark");
  });

  // FOOTER YEAR
  if (get("year")) {
    get("year").textContent = new Date().getFullYear();
  }

  console.log("Toolora JavaScript loaded successfully!");

});


  // TOOL NAVIGATION FIX

  const toolNames = [
    "compress",
    "resize",
    "merge",
    "split",
    "word",
    "qr",
    "age",
    "case"
  ];

  window.showTool = function(name) {
    document.getElementById("hero").style.display = "none";
    document.getElementById("homeView").style.display = "none";

    toolNames.forEach(function(tool) {
      document.getElementById(tool + "Panel").style.display = "none";
    });

    document.getElementById(name + "Panel").style.display = "block";

    window.scrollTo(0, 0);
  };

  window.showHome = function() {
    toolNames.forEach(function(tool) {
      document.getElementById(tool + "Panel").style.display = "none";
    });

    document.getElementById("hero").style.display = "";
    document.getElementById("homeView").style.display = "";

    window.scrollTo(0, 0);
  };

  document.querySelectorAll(".tool-card").forEach(function(card, index) {
    card.addEventListener("click", function() {
      showTool(toolNames[index]);
    });
  });




const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNav = document.getElementById("mobileNav");

if (mobileMenuBtn && mobileNav) {
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("active");

    mobileMenuBtn.setAttribute("aria-expanded", isOpen);
    mobileMenuBtn.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    mobileMenuBtn.textContent = isOpen ? "✕" : "☰";
  });
}

// Desktop dropdown click support
document.querySelectorAll(".dropdown-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const dropdown = button.closest(".dropdown");
    const isOpen = dropdown.classList.toggle("open");

    button.setAttribute("aria-expanded", isOpen);
  });
});

// Close mobile menu after navigation
document.querySelectorAll(".mobile-nav a").forEach(link => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("active");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileMenuBtn.textContent = "☰";
  });
});


