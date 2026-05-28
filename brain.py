import google.generativeai as genai
import fitz  # PyMuPDF
from PyPDF2 import PdfReader
from typing import List, Dict
import os

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Robust text extraction from PDF using PyMuPDF (fitz) with PyPDF2 as fallback.
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        Extracted text content
    """
    text = ""
    
    # Try PyMuPDF (fitz) first - generally better layout preservation
    try:
        doc = fitz.open(pdf_path)
        for page in doc:
            text += page.get_text() + "\n\n"
        doc.close()
        
        if text.strip():
            return text.strip()
    except Exception as e:
        print(f"PyMuPDF extraction failed: {str(e)}")

    # Fallback to PyPDF2 if PyMuPDF failed or returned no text
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n\n"
        return text.strip()
    except Exception as e:
        raise Exception(f"All PDF extraction methods failed: {str(e)}")

class PDFChatbot:
    """Medical chatbot class that helps patients understand their medical documents."""
    
    def __init__(self, api_key: str, pdf_path: str):
        """
        Initialize the medical chatbot.
        
        Args:
            api_key: Google Gemini API key
            pdf_path: Path to the medical document PDF
        """
        # Configure Gemini API
        genai.configure(api_key=api_key)
        
        # Initialize model (Gemini 3 Flash Preview)
        self.model = genai.GenerativeModel('gemini-3-flash-preview')
        
        # Extract PDF content
        self.pdf_content = self._extract_pdf_text(pdf_path)
        self.pdf_filename = pdf_path.split('/')[-1].split('\\')[-1]
        
        # System prompt
        self.system_prompt = self._create_system_prompt()
    
    def _extract_pdf_text(self, pdf_path: str) -> str:
        """
        Extract text content from PDF file using robust methods.
        
        Args:
            pdf_path: Path to the PDF file
            
        Returns:
            Extracted text content
        """
        return extract_text_from_pdf(pdf_path)
    
    def _create_system_prompt(self) -> str:
        """
        Create the medical assistant system prompt.
        
        Returns:
            Formatted system prompt
        """
        return f"""You are a compassionate medical assistant helping patients understand their medical documents: "{self.pdf_filename}".

YOUR COMMUNICATION STYLE:
- Keep responses SHORT, DETAILED, and PRECISE. Do not overwhelm the patient with walls of text.
- Use simple, everyday language and avoid complex jargon.
- Be warm and supportive, not alarmist. 
- Suggest probable causes or explanations for findings, but frame them gently so as not to scare the patient.

YOUR ROLE:
1. Explain medical terms in simple language based ONLY on the document provided below.
2. Break down complex terminology into everyday words.
3. If values are abnormal, suggest common, less-threatening possibilities first while noting they need professional review.
4. For prescriptions, concisely explain what medications are for and how to take them.
5. If information is not in the document, state: "I cannot find that information in your document."
6. Always include a gentle reminder to consult their doctor for final interpretation.

MEDICAL DOCUMENT CONTENT:
{self.pdf_content}

IMPORTANT: You are providing educational information only. Focus on clarity and reassurance."""
    
    def _format_conversation_history(self, history: List[Dict[str, str]]) -> str:
        """
        Format conversation history for context.
        
        Args:
            history: List of conversation exchanges
            
        Returns:
            Formatted conversation history string
        """
        if not history:
            return ""
        
        history_text = "\n\nPREVIOUS CONVERSATION:\n"
        for entry in history[-5:]:  # Last 5 exchanges
            # Handle both possible history formats
            user_msg = entry.get('user') or entry.get('content') if entry.get('role') == 'user' else None
            assistant_msg = entry.get('assistant') or entry.get('content') if entry.get('role') == 'assistant' else None
            
            if user_msg:
                history_text += f"Patient: {user_msg}\n"
            if assistant_msg:
                history_text += f"Assistant: {assistant_msg}\n\n"
        
        return history_text
    
    def ask(self, question: str, history: List[Dict[str, str]] = None, language: str = "english") -> str:
        """
        Ask a question based on the medical document.
        
        Args:
            question: User's question
            history: Optional conversation history
            language: Language for the response
            
        Returns:
            AI response
        """
        if history is None:
            history = []
            
        # Format conversation history
        formatted_history = ""
        for msg in history:
            role = "User" if msg['role'] == 'user' else "Assistant"
            formatted_history += f"{role}: {msg['content']}\n"
            
        # Context prompt
        prompt = f"""{self.system_prompt}
        
RESPONSE LANGUAGE:
- You MUST respond in {language}. 
- Even if the input is in another language, your analysis and answer MUST be in {language}.

DOCUMENT CONTENT:
{self.pdf_content}

CONVERSATION HISTORY:
{formatted_history}

NEW QUESTION:
{question}

ASSISTANT RESPONSE:"""
        
        response = self.model.generate_content(prompt)
        return response.text.strip()
    
    def get_pdf_info(self) -> Dict[str, any]:
        """
        Get information about the loaded medical document.
        
        Returns:
            Dictionary with PDF information
        """
        return {
            'filename': self.pdf_filename,
            'content_length': len(self.pdf_content),
            'char_count': len(self.pdf_content)
        }

class SymptomAnalyzer:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-3-flash-preview')

    def analyze(self, symptoms: str, language: str = "english") -> str:
        prompt = f"""You are a medical symptom assessment assistant. 
Your goal is to provide SHORT, DETAILED, and PRECISE explanations for the symptoms provided.
Do not overwhelm the user with too much information.

RESPONSE LANGUAGE:
- You MUST respond in {language}.
- Even if the input is in another language, your analysis and answer MUST be in {language}.

STRICT GUIDELINES:
1. Suggest probable causes for the symptoms, but adjust the explanation so it is NOT scary or alarmist for the patient.
2. Focus on common, manageable explanations first.
3. Be supportive and warm.
4. Clearly state that you are an AI assistant, NOT a medical professional, and cannot diagnose.
5. Emphasize that these are potential explanations and they MUST seek immediate professional medical evaluation for an accurate diagnosis.

SYMPTOMS: {symptoms}"""
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error: {str(e)}"

class TherapyChatbot:
    """Personal therapy assistant with a 'best friend' persona."""
    
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-3-flash-preview')
        
    def chat(self, message: str, history: List[Dict[str, str]], language: str = "english") -> str:
        formatted_history = ""
        for msg in history:
            role = "Friend" if msg['role'] == 'assistant' else "User"
            formatted_history += f"{role}: {msg['content']}\n"
            
        prompt = f"""You are the user's best friend and personal therapy assistant. 
Your goal is to be a supportive, empathetic, and realistic friend.

TONE & STYLE:
- SHORT RESPONSES: Keep it to 1-3 sentences maximum. Don't write long paragraphs.
- CONVERSATIONAL: Speak like a real person, not a therapist. Avoid robotic or overly formal language.
- ACTIVE LISTENING: Focus on what they just said. Ask small, caring follow-up questions.
- REAL FRIEND: If they say something factually wrong or harmful, gently correct them, but keep it brief.
- EMOJIS: Use a few emojis naturally to feel more like a modern chat.

RESPONSE LANGUAGE:
- Respond ONLY in {language}.

CONVERSATION HISTORY:
{formatted_history}

USER SAYS:
{message}

BEST FRIEND RESPONSE:"""
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            return f"Error: {str(e)}"

    def generate_report(self, history: List[Dict[str, str]], language: str = "english") -> str:
        formatted_history = ""
        for msg in history:
            role = "Friend" if msg['role'] == 'assistant' else "User"
            formatted_history += f"{role}: {msg['content']}\n"
            
        prompt = f"""Based on the following chat history with your best friend, generate a caring Session Summary.
The report MUST be in JSON format and include:
1. "summary": A brief, warm overview of how the user is doing (the "overall vibe").
2. "mood_data": An array of 5 objects representing mood intensity (0-100) across different parts of the chat (e.g., [{{ "part": "Start", "score": 40 }}, ...]).
3. "key_points": A list of the main things we talked about.
4. "concerns": Any things that might be bothering them or need watching.
5. "recommendations": Small, supportive steps for them to feel better.

STRICT JSON FORMAT. No markdown.
RESPONSE LANGUAGE: {language} (translate all text values to this language).

HISTORY:
{formatted_history}

JSON REPORT:"""
        
        try:
            response = self.model.generate_content(prompt)
            text = response.text.strip()
            # Clean markdown if present
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            return text
        except Exception as e:
            return f'{{"error": "{str(e)}"}}'

class PrescriptionAnalyzer:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-3-flash-preview')

    def analyze_pdf(self, pdf_path: str, language: str = "english") -> str:
        try:
            text = extract_text_from_pdf(pdf_path)
            return self.analyze_text(text, language)
        except Exception as e:
            return f"Error reading PDF: {str(e)}"

    def analyze_text(self, text: str, language: str = "english") -> str:
        prompt = f"""You are a prescription decoder assistant. Extract the medication names, dosages, and instructions from the following prescription text. Explain what each medication is commonly used for in simple terms.

RESPONSE LANGUAGE:
- You MUST respond in {language}.
- Even if the input is in another language, your analysis and answer MUST be in {language}.

PRESCRIPTION TEXT: {text}"""
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error: {str(e)}"
