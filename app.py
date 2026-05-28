import os
import json
import requests
import google.generativeai as genai
from bs4 import BeautifulSoup
from flask import Flask, request, jsonify
from flask_cors import CORS
from brain import PDFChatbot, SymptomAnalyzer, PrescriptionAnalyzer, TherapyChatbot
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Global instances (for simplicity)
chatbot = None
symptom_analyzer = None
prescription_analyzer = None
therapy_chatbot = None

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/upload', methods=['POST'])
def upload_file():
    global chatbot
    
    print("Upload request received")
    
    if 'file' not in request.files:
        print("Error: No file part")
        return jsonify({'error': 'No file part in the request'}), 400
    
    file = request.files['file']
    api_key = request.form.get('api_key')
    
    if file.filename == '':
        print("Error: No selected file")
        return jsonify({'error': 'No selected file'}), 400
    
    if not api_key:
        print("Error: API key is missing")
        return jsonify({'error': 'Gemini API key is required. Please set it in the settings.'}), 400
    
    print(f"File received: {file.filename}, API key present: {bool(api_key)}")
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        if not os.path.exists(app.config['UPLOAD_FOLDER']):
            os.makedirs(app.config['UPLOAD_FOLDER'])
            
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        print(f"File saved to {filepath}")
        
        try:
            chatbot = PDFChatbot(api_key=api_key, pdf_path=filepath)
            print("Chatbot initialized successfully")
            return jsonify({
                'message': 'File uploaded and chatbot initialized successfully',
                'info': chatbot.get_pdf_info()
            }), 200
        except Exception as e:
            print(f"Error initializing chatbot: {str(e)}")
            return jsonify({'error': f"AI Initialization Error: {str(e)}"}), 500
    
    print(f"Error: File type not allowed for {file.filename}")
    return jsonify({'error': f'File type not allowed. Please upload a PDF file.'}), 400

@app.route('/api/chat', methods=['POST'])
def chat():
    global chatbot
    
    data = request.json
    api_key = data.get('api_key')
    question = data.get('question')
    history = data.get('history', [])
    language = data.get('language', 'english')
    
    if not question:
        return jsonify({'error': 'Question is required'}), 400
    
    if not chatbot:
        return jsonify({'error': 'Please upload a medical report first to start chatting.'}), 400
    
    try:
        response = chatbot.ask(question, history, language=language)
        return jsonify({'response': response}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analyze-symptoms', methods=['POST'])
def analyze_symptoms():
    global symptom_analyzer
    data = request.json
    symptoms = data.get('symptoms')
    api_key = data.get('api_key')
    language = data.get('language', 'english')
    
    if not symptoms:
        return jsonify({'error': 'Symptoms are required'}), 400
    if not api_key:
        return jsonify({'error': 'Gemini API key is required'}), 400
        
    try:
        symptom_analyzer = SymptomAnalyzer(api_key=api_key)
        response = symptom_analyzer.analyze(symptoms, language=language)
        return jsonify({'response': response}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analyze-prescription', methods=['POST'])
def analyze_prescription():
    global prescription_analyzer
    api_key = request.form.get('api_key')
    text = request.form.get('text')
    file = request.files.get('file')
    language = request.form.get('language', 'english')
    
    if not api_key:
        return jsonify({'error': 'Gemini API key is required'}), 400
    
    try:
        prescription_analyzer = PrescriptionAnalyzer(api_key=api_key)
            
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            response = prescription_analyzer.analyze_pdf(filepath, language=language)
        elif text:
            response = prescription_analyzer.analyze_text(text, language=language)
        else:
            return jsonify({'error': 'Either prescription text or PDF file is required'}), 400
            
        return jsonify({'response': response}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/medical-news', methods=['GET'])
def get_medical_news():
    language = request.args.get('language', 'english')
    api_key = request.args.get('api_key')
    try:
        # Fetching medical news from Google News RSS feed
        url = "https://news.google.com/rss/search?q=medical+outcomes+health+breakthroughs+world+news&hl=en-US&gl=US&ceid=US:en"
        response = requests.get(url, timeout=10)
        
        if response.status_code != 200:
            return jsonify({'error': 'Failed to fetch news'}), 500
            
        # Using lxml-xml parser which is more robust for Google News RSS
        soup = BeautifulSoup(response.content, 'xml')
        items = soup.find_all('item')
        
        news_list = []
        news_to_translate = []
        
        for item in items[:15]: # Get latest 15 news items
            # Extracting description and potential image from the <description> tag
            desc_html = item.description.text if item.description else ''
            desc_soup = BeautifulSoup(desc_html, 'html.parser')
            
            # Clean description text
            description = desc_soup.get_text()
            title = item.title.text if item.title else 'No Title'
            
            # Try to find an image in the description HTML
            img_tag = desc_soup.find('img')
            img_url = img_tag['src'] if img_tag and img_tag.has_attr('src') else None
            
            news_item = {
                'title': title,
                'link': item.link.text if item.link else '#',
                'pubDate': item.pubDate.text if item.pubDate else '',
                'source': item.source.text if item.source else 'Unknown Source',
                'description': description,
                'imageUrl': img_url
            }
            news_list.append(news_item)
            news_to_translate.append({'title': title, 'description': description})

        # If language is not english and we have an API key, translate in batch
        print(f"Translating news to {language}. API Key present: {bool(api_key)}")
        if language.lower() != 'english' and api_key:
            try:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-3-flash-preview')
                
                # Prepare batch translation prompt
                translation_prompt = f"""
                Translate the following list of medical news titles and descriptions into {language}.
                Maintain the same order and return the result as a JSON array of objects with "title" and "description" keys.
                
                News to translate:
                {json.dumps(news_to_translate)}
                
                STRICT RESPONSE FORMAT:
                - Return ONLY a valid JSON array.
                - Do NOT include markdown formatting like ```json.
                """
                
                trans_response = model.generate_content(translation_prompt)
                translated_data = trans_response.text.strip()
                print(f"Translation response received. Length: {len(translated_data)}")
                
                # Clean potential markdown
                if "```json" in translated_data:
                    translated_data = translated_data.split("```json")[1].split("```")[0].strip()
                elif "```" in translated_data:
                    translated_data = translated_data.split("```")[1].split("```")[0].strip()
                
                translated_list = json.loads(translated_data)
                
                # Update news_list with translated content
                for i in range(min(len(news_list), len(translated_list))):
                    news_list[i]['title'] = translated_list[i].get('title', news_list[i]['title'])
                    news_list[i]['description'] = translated_list[i].get('description', news_list[i]['description'])
                    
            except Exception as trans_err:
                print(f"Translation error: {str(trans_err)}")
                # Continue with original news if translation fails

        # Final cleanup for description length
        for item in news_list:
            if len(item['description']) > 200:
                item['description'] = item['description'][:197] + "..."
            
        return jsonify({'news': news_list}), 200
    except Exception as e:
        print(f"Error fetching news: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/disease-info', methods=['POST'])
def get_disease_info():
    try:
        data = request.json
        disease_name = data.get('disease')
        api_key = data.get('api_key')
        language = data.get('language', 'english')
        
        if not disease_name:
            return jsonify({'error': 'Disease name is required'}), 400
        
        if not api_key:
            return jsonify({'error': 'Gemini API key is required'}), 400

        # Configure genai with the provided API key
        genai.configure(api_key=api_key)

        # Using Gemini 2.5 Flash to get structured disease information
        prompt = f"""
        First, verify if '{disease_name}' is a recognized medical disease, condition, or health-related ailment.
        
        If it is NOT a recognized medical disease or condition (e.g., if it's a random object, building material, or non-medical term), 
        return EXACTLY this JSON structure:
        {{
            "is_valid": false,
            "error_message": "Not a known disease or medical condition."
        }}

        If it IS a recognized disease, provide detailed information in this JSON format:
         {{
             "is_valid": true,
             "name": "The name of the disease",
             "classification": "e.g., Infectious, Chronic, Genetic, etc.",
             "risk_score": 0-100 (a numeric score representing general severity/health risk),
             "description": "A brief, clear overview",
             "causes": ["List of primary causes"],
             "symptoms": ["List of common symptoms"],
             "treatments": ["List of common treatments or cures"],
             "risk_factors": ["List of risk factors"],
             "prevention": ["List of prevention methods"],
             "outlook": "General prognosis or outlook"
         }}

        STRICT RESPONSE LANGUAGE:
        - All text fields in the JSON response MUST be written in {language}.
        - Do NOT translate keys like "is_valid", "name", etc., ONLY translate the string values.

        Keep the tone professional, concise, and non-alarmist. 
        Format the response as a valid JSON object.
        """
        
        # We'll use the SymptomAnalyzer's model for consistency or a direct call
        # Since SymptomAnalyzer is already set up with Gemini 2.5 Flash
        from brain import SymptomAnalyzer
        analyzer = SymptomAnalyzer(api_key=api_key)
        
        # Use the generate_content method directly for structured output
        model = genai.GenerativeModel('gemini-3-flash-preview')
        response = model.generate_content(prompt)
        
        # Extract JSON from response
        # import json # already imported at top
        text = response.text
        # Basic JSON extraction if model wraps it in markdown
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
            
        disease_info = json.loads(text)
        return jsonify(disease_info), 200
        
    except Exception as e:
        print(f"Error fetching disease info: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/drug-info', methods=['POST'])
def get_drug_info():
    try:
        data = request.json
        drug_name = data.get('drug')
        api_key = data.get('api_key')
        language = data.get('language', 'english')
        
        if not drug_name:
            return jsonify({'error': 'Drug name is required'}), 400
        if not api_key:
            return jsonify({'error': 'API key is required'}), 400

        genai.configure(api_key=api_key)

        prompt = f"""
        First, verify if '{drug_name}' is a recognized medicine, pharmaceutical drug, or therapeutic substance.
        
        If it is NOT a recognized medicine or drug (e.g., if it's a random object, material, or non-medical substance), 
        return EXACTLY this JSON structure:
        {{
            "is_valid": false,
            "error_message": "Not a known drug or medicine."
        }}

        If it IS a recognized medicine or drug, provide detailed information in this JSON format:
        {{
            "is_valid": true,
            "name": "The name of the drug/medicine",
            "classification": "e.g., Analgesic, Antibiotic, Beta-blocker, etc.",
            "risk_score": 0-100 (a numeric score representing side effect severity or toxicity risk),
            "description": "A brief overview of what it is",
            "uses": ["List of primary medical uses"],
            "mechanism": "How it works in the body",
            "side_effects": ["List of common side effects"],
            "precautions": ["List of precautions and warnings"],
            "interactions": ["Common drug or food interactions"],
            "dosage": "General dosage information (with a disclaimer to consult a doctor)"
        }}

        STRICT RESPONSE LANGUAGE:
        - All text fields in the JSON response MUST be written in {language}.
        - Do NOT translate keys like "is_valid", "name", etc., ONLY translate the string values.

        Keep the tone professional, concise, and non-alarmist. 
        Format the response as a valid JSON object.
        """
        
        model = genai.GenerativeModel('gemini-3-flash-preview')
        response = model.generate_content(prompt)
        
        # import json # already imported at top
        text = response.text
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
            
        drug_info = json.loads(text)
        return jsonify(drug_info), 200
        
    except Exception as e:
        print(f"Error fetching drug info: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/therapy-chat', methods=['POST'])
def therapy_chat():
    global therapy_chatbot
    data = request.json
    message = data.get('message')
    history = data.get('history', [])
    api_key = data.get('api_key')
    language = data.get('language', 'english')
    
    if not message:
        return jsonify({'error': 'Message is required'}), 400
    if not api_key:
        return jsonify({'error': 'API key is required'}), 400
        
    try:
        if not therapy_chatbot:
            therapy_chatbot = TherapyChatbot(api_key=api_key)
        
        response = therapy_chatbot.chat(message, history, language=language)
        return jsonify({'response': response}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/mental-health-report', methods=['POST'])
def mental_health_report():
    global therapy_chatbot
    data = request.json
    history = data.get('history', [])
    api_key = data.get('api_key')
    language = data.get('language', 'english')
    
    if not history:
        return jsonify({'error': 'Conversation history is required'}), 400
    if not api_key:
        return jsonify({'error': 'API key is required'}), 400
        
    try:
        if not therapy_chatbot:
            therapy_chatbot = TherapyChatbot(api_key=api_key)
            
        report = therapy_chatbot.generate_report(history, language=language)
        return jsonify(json.loads(report)), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
