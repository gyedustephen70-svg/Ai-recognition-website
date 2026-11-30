
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed."
    });
  }

  try {
    const endpoint = process.env.ULTRALYTICS_ENDPOINT;
    const apiKey = process.env.ULTRALYTICS_API_KEY;

    if (!endpoint || !apiKey) {
      return res.status(500).json({
        error: "AI connection settings are missing."
      });
    }

    const { image, contentType } = req.body || {};

    if (!image || !contentType) {
      return res.status(400).json({
        error: "Please upload an image."
      });
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
      return res.status(400).json({
        error: "Unsupported image format."
      });
    }

    const imageBuffer = Buffer.from(image, "base64");

    if (!imageBuffer.length || imageBuffer.length > 3 * 1024 * 1024) {
      return res.status(400).json({
        error: "Image must be smaller than 3 MB."
      });
    }

    const formData = new FormData();

    const imageBlob = new Blob([imageBuffer], {
      type: contentType
    });

    formData.append("file", imageBlob, "image.jpg");
    formData.append("conf", "0.25");
    formData.append("iou", "0.5");
    formData.append("imgsz", "640");

    const aiResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body: formData
    });

    const result = await aiResponse.json();

    if (!aiResponse.ok) {
      return res.status(aiResponse.status).json({
        error: result.error || "Ultralytics could not process the image."
      });
    }

    return res.status(200).json(result);

  } catch (error) {
    console.error("Detection error:", error);

    return res.status(500).json({
      error: "Something went wrong while analyzing the image."
    });
  }
}
