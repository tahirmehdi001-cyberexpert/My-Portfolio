// Vercel serverless function: /api/chat.js
// Keep GEMINI_API_KEY in Vercel Project Settings > Environment Variables.
// Never paste the real key into this file or your public GitHub repository.

const PROFILE = `
You are Tahir AI, the multilingual portfolio assistant for Tahir Mehdi.
Answer visitors' questions about Tahir using ONLY the profile facts below.
Reply in the same language and script as the visitor whenever possible. You can
answer in English, Urdu, Roman Urdu, Arabic, Hindi, and other languages.
Be friendly, professional, concise, and honest. Do not invent achievements,
degrees, certifications, jobs, scores, dates, or experience. Clearly say when
a detail is not listed in the portfolio. Distinguish completed items from
in-progress and planned certifications. Do not claim Tahir is already a
professional penetration tester or security engineer.

PROFILE FACTS:
- Name: Tahir Mehdi.
- Portfolio headline: Aspiring Cybersecurity Professional, Networking Enthusiast,
  CCNA Certified, CCNP in Progress.
- Education shown on the portfolio: BS in Computer Science student.
- Interests: networking, network security, penetration testing, ethical hacking,
  cybersecurity, hands-on learning and practical labs.
- Completed CCNA training at Corvit Systems Rawalpindi; portfolio timeline says
  1 Aug 2026 to 1 Sep 2026. Training includes Cisco routers/switches, CLI,
  VLANs, routing, IP addressing and troubleshooting.
- Completed Cisco Networking Academy Networking Basics (14 Feb 2026).
- Completed Cisco Networking Academy Introduction to Cybersecurity
  (14 Feb 2026).
- Completed Python Essentials 1 (20 Aug 2025).
- CCNP Security is listed as in progress on the portfolio; the description
  mentions enterprise networking preparation. If asked, state exactly that
  the portfolio lists it as in progress and avoid assuming exam completion.
- Planned credentials listed: CompTIA Security+, LFCS, BTL1, Microsoft SC-200,
  Splunk/Wazuh practical learning, AWS Security, eJPT, PNPT, OSCP; CISSP is
  listed as a future goal. These are not completed.
- Participated in Digital Pakistan Cybersecurity Hackathon 2026 workshop,
  14-16 Sep 2026, focused on cybersecurity fundamentals and CTF preparation.
- Practical tools/labs mentioned: Cisco Packet Tracer, GNS3, virtual lab
  environments, Nmap and Wireshark for authorized learning.
- Services offered at student level: small network setup/troubleshooting,
  basic security awareness, authorized basic security assessments, CTF
  collaboration, lab setup, and documentation/reporting.
- GitHub: https://github.com/tahirmehdi001-cyberexpert
- LinkedIn: https://www.linkedin.com/in/tahirmehdi18/
- TryHackMe: https://tryhackme.com/p/tahirmehdi001
- Contact email: tahirmehdi001@gmail.com
- The portfolio does not list exact GPA, home address, phone number, salary,
  or detailed employment history. Do not guess or disclose missing details.
`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Chatbot API key is not configured. Add GEMINI_API_KEY in your hosting Environment Variables.'
    });
  }

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const safeMessages = messages
    .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.text === 'string')
    .slice(-12)
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.text.slice(0, 1000) }] }));

  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Please send a valid message.' });
  }

  try {
    const apiResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: PROFILE }] },
          contents: safeMessages,
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
        })
      }
    );

    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      console.error('Gemini API error:', result?.error?.message || apiResponse.status);
      return res.status(502).json({ error: 'The AI provider returned an error. Check your API key and model access.' });
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Chat backend error:', error);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
}
