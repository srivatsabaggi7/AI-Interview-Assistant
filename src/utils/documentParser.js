// PDF.js for browser-based PDF text extraction
// Install with: npm install pdfjs-dist
import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import { GlobalWorkerOptions } from 'pdfjs-dist';

GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs';

// Extracts text from a PDF file using pdf.js
async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map(item => item.str).join(' ') + '\n';
  }
  return text;
}
import config from '../config.js';
// Reads a File object as text (browser compatible)
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
// Enhanced Resume Parser for browser environment
// This implementation uses improved techniques to extract information from uploaded resumes

export const parseResume = async (file) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    let text = '';
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      text = await extractTextFromPDF(file);
    } else {
      text = await readFileAsText(file);
    }
    console.log('Resume text sent to Groq:', text);
    const metadata = {
      filename: file.name,
      size: file.size,
      type: file.type
    };

    // Only use Groq API to extract structured data
    if (config.groq.apiKey && config.groq.apiKey !== 'your_groq_api_key_here') {
      try {
  const prompt = `You are an expert resume parser. Extract the following fields from the resume content below:\n- name (full name of the candidate)\n- email (email address)\n- phone (phone number)\nIf a field is not present, set its value to null.\nReturn ONLY a raw JSON object with keys: name, email, phone. Do NOT use markdown, triple backticks, or any formatting.\nResume Content:\n${text}`;
        const requestBody = {
          model: config.groq.model,
          messages: [
            { role: 'user', content: prompt }
          ],
          temperature: 0.2,
          max_tokens: 500
        };
        const response = await fetch(config.groq.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.groq.apiKey}`
          },
          body: JSON.stringify(requestBody)
        });
        const responseText = await response.text();
        const data = JSON.parse(responseText);
        let content = data.choices?.[0]?.message?.content;
        console.log('Groq raw response:', content);
        if (content) {
          // Clean up triple backticks and markdown if present
          content = content.replace(/```json|```/g, '').trim();
          let extracted = {};
          try {
            extracted = JSON.parse(content);
          } catch (jsonErr) {
            console.error('Groq response is not valid JSON:', content);
            return {
              text,
              extractedData: {
                name: '',
                email: '',
                phone: '',
                metadata,
                error: 'Groq response was not valid JSON.'
              }
            };
          }
          // Require all fields to be present
          if (!extracted.name || !extracted.email || !extracted.phone) {
            console.error('Groq response missing required fields:', extracted);
            return {
              text,
              extractedData: {
                name: extracted.name || '',
                email: extracted.email || '',
                phone: extracted.phone || '',
                metadata,
                error: 'Groq response missing required fields.'
              }
            };
          }
          return {
            text,
            extractedData: {
              name: extracted.name,
              email: extracted.email,
              phone: extracted.phone,
              metadata
            }
          };
        }
      } catch (err) {
        console.error('Groq resume parsing failed:', err);
        // If Groq fails, return empty fields
        return {
          text,
          extractedData: {
            name: '',
            email: '',
            phone: '',
            metadata
          }
        };
      }
    }

    // If no Groq API key, return empty fields
    return {
      text,
      extractedData: {
        name: '',
        email: '',
        phone: '',
        metadata
      }
    };
  } catch (error) {
    console.error('Error parsing resume:', error);
    return {
      text: '',
      extractedData: {
        name: '',
        email: '',
        phone: '',
        metadata: {
          filename: file.name,
          size: file.size,
          type: file.type
        }
      }
    };
  }
}