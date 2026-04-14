exports.renderChat = (req, res) => {
    res.render("index");
};

exports.handleStream = async (req, res) => {
    const { message, imageBase64, history } = req.body;
    let chatContext = JSON.parse(history);

    let userContent = [];
    if (message) userContent.push({ type: "text", text: message });
    if (imageBase64) {
        userContent.push({
            type: "image_url",
            image_url: { url: imageBase64 }
        });
    }

    chatContext.push({ role: "user", content: userContent });

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: chatContext,
                stream: true,
                max_tokens: 1000
            })
        });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            res.write(decoder.decode(value));
        }
        res.end();

    } catch (err) {
        console.error("Stream Error:", err);
        res.status(500).end();
    }
};