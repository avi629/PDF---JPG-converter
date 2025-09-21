let latestJpgData = null;
let latestPdf = null;

// PDF → JPG
async function convertPdfToJpg() {
  const file = document.getElementById("pdfInput").files[0];
  if (!file) return alert("Please select a PDF");

  const fileReader = new FileReader();
  fileReader.onload = async function () {
    const typedarray = new Uint8Array(this.result);

    const pdf = await pdfjsLib.getDocument(typedarray).promise;
    const page = await pdf.getPage(1); // first page only

    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvasContext: context, viewport: viewport }).promise;

    latestJpgData = canvas.toDataURL("image/jpeg");

    document.getElementById("jpgOutput").innerHTML = `<img src="${latestJpgData}" alt="Preview">`;
    document.getElementById("downloadJpgBtn").style.display = "inline-block";
  };
  fileReader.readAsArrayBuffer(file);
}

function downloadJpg() {
  if (!latestJpgData) return;
  const a = document.createElement("a");
  a.href = latestJpgData;
  a.download = "output.jpg";
  a.click();
}

// JPG → PDF
async function convertJpgToPdf() {
  const file = document.getElementById("jpgInput").files[0];
  if (!file) return alert("Please select an image");

  const reader = new FileReader();
  reader.onload = function () {
    const imgData = reader.result;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    const img = new Image();
    img.onload = function () {
      const width = pdf.internal.pageSize.getWidth();
      const height = (img.height * width) / img.width;
      pdf.addImage(imgData, "JPEG", 0, 0, width, height);

      latestPdf = pdf;
      document.getElementById("pdfOutput").innerHTML = `<p>Your PDF Ready for Download ✅</p>`;
      document.getElementById("downloadPdfBtn").style.display = "inline-block";
    };
    img.src = imgData;
  };
  reader.readAsDataURL(file);
}

function downloadPdf() {
  if (!latestPdf) return;
  latestPdf.save("output.pdf");
}
