from flask import Flask, render_template, jsonify, request
import urllib.request
import xml.etree.ElementTree as ET
import re
from datetime import datetime
import traceback

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def clean_html_tags(text):
    """Utility to strip HTML tags for simple text search and tweet summaries."""
    if not text:
        return ""
    # Replace link tags with text [link_text](href) or just text
    text_no_tags = re.sub(r'<a[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>', r'\2 (\1)', text)
    # Remove all other tags
    text_no_tags = re.sub(r'<[^>]+>', '', text_no_tags)
    # Unescape common html entities
    text_no_tags = text_no_tags.replace('&nbsp;', ' ').replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
    # Replace multiple newlines/spaces
    text_no_tags = re.sub(r'\s+', ' ', text_no_tags).strip()
    return text_no_tags

def fetch_and_parse_release_notes():
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    req = urllib.request.Request(FEED_URL, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as response:
        xml_data = response.read()
    
    root = ET.fromstring(xml_data)
    ns = "{http://www.w3.org/2005/Atom}"
    entries = root.findall(f"{ns}entry")
    
    parsed_items = []
    
    for entry in entries:
        date_str = entry.find(f"{ns}title").text.strip()
        updated_str = entry.find(f"{ns}updated").text.strip()
        entry_id = entry.find(f"{ns}id").text.strip()
        
        content_el = entry.find(f"{ns}content")
        content_html = content_el.text if content_el is not None else ""
        
        if not content_html:
            continue
            
        # Parse the HTML content to find separate updates under <h3> headers
        parts = re.split(r'<h3>(.*?)</h3>', content_html)
        
        # If there are no <h3> tags, treat the whole content as one item
        if len(parts) == 1:
            cleaned_text = clean_html_tags(content_html)
            parsed_items.append({
                'id': f"{entry_id}_0",
                'date': date_str,
                'updated': updated_str,
                'type': 'Update',
                'content': content_html.strip(),
                'text_summary': cleaned_text[:150] + ("..." if len(cleaned_text) > 150 else ""),
                'full_text': cleaned_text
            })
            continue
            
        j = 1
        item_index = 0
        while j < len(parts):
            note_type = parts[j].strip()
            note_content = parts[j+1].strip() if j+1 < len(parts) else ""
            
            cleaned_text = clean_html_tags(note_content)
            
            parsed_items.append({
                'id': f"{entry_id}_{item_index}",
                'date': date_str,
                'updated': updated_str,
                'type': note_type,
                'content': note_content,
                'text_summary': cleaned_text[:150] + ("..." if len(cleaned_text) > 150 else ""),
                'full_text': cleaned_text
            })
            item_index += 1
            j += 2
            
    return parsed_items

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    try:
        notes = fetch_and_parse_release_notes()
        return jsonify({
            'success': True,
            'notes': notes,
            'count': len(notes),
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    # Run the server locally on port 5000
    app.run(debug=True, port=5000)
