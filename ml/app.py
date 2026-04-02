from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Models storage
models = {}
scalers = {}
label_encoders = {}
metrics = {}

# Training data (synthetic data for demonstration)
def generate_training_data():
    """Generate synthetic training data for employee performance prediction"""
    np.random.seed(42)
    n_samples = 500
    
    departments = ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations', 'IT', 'Support']
    
    data = {
        'experience': np.random.randint(0, 20, n_samples),
        'salary': np.random.randint(30000, 150000, n_samples),
        'department': np.random.choice(departments, n_samples),
        'attendance': np.random.randint(60, 100, n_samples),
        'taskCompletionRate': np.random.randint(50, 100, n_samples),
        'overtime': np.random.randint(0, 50, n_samples),
        'previousRating': np.random.uniform(1, 5, n_samples)
    }
    
    # Generate performance categories based on features
    performance = []
    for i in range(n_samples):
        score = (
            data['experience'][i] * 2 +
            (150000 - data['salary'][i]) / 5000 +
            data['attendance'][i] * 0.3 +
            data['taskCompletionRate'][i] * 0.4 +
            data['overtime'][i] * 0.5 +
            data['previousRating'][i] * 5
        )
        
        if score > 120:
            performance.append('High Performer')
        elif score > 80:
            performance.append('Medium Performer')
        else:
            performance.append('Low Performer')
    
    data['performance'] = performance
    return pd.DataFrame(data)

def train_models():
    """Train all ML models and calculate metrics"""
    global models, scalers, label_encoders, metrics
    
    # Generate training data
    df = generate_training_data()
    
    # Prepare features
    X = df.drop('performance', axis=1)
    y = df['performance']
    
    # Encode categorical variables
    le_dept = LabelEncoder()
    X['department'] = le_dept.fit_transform(X['department'])
    label_encoders['department'] = le_dept
    
    # Encode target
    le_perf = LabelEncoder()
    y_encoded = le_perf.fit_transform(y)
    label_encoders['performance'] = le_perf
    
    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    scalers['scaler'] = scaler
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    
    # Define algorithms
    algorithms = {
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
        'KNN': KNeighborsClassifier(n_neighbors=5),
        'Decision Tree': DecisionTreeClassifier(max_depth=10, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'SVM': SVC(kernel='rbf', probability=True, random_state=42)
    }
    
    # Train and evaluate each model
    metrics = {'results': [], 'bestModel': None, 'bestAccuracy': 0}
    
    for name, model in algorithms.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, average='weighted')
        recall = recall_score(y_test, y_pred, average='weighted')
        f1 = f1_score(y_test, y_pred, average='weighted')
        
        model_metrics = {
            'algorithm': name,
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1Score': f1
        }
        metrics['results'].append(model_metrics)
        
        if accuracy > metrics['bestAccuracy']:
            metrics['bestAccuracy'] = accuracy
            metrics['bestModel'] = name
        
        models[name] = model
    
    # Save models
    os.makedirs('models', exist_ok=True)
    joblib.dump(models, 'models/ml_models.pkl')
    joblib.dump(scalers, 'models/scalers.pkl')
    joblib.dump(label_encoders, 'models/encoders.pkl')
    
    return metrics

def load_models():
    """Load pre-trained models"""
    global models, scalers, label_encoders
    
    if os.path.exists('models/ml_models.pkl'):
        models = joblib.load('models/ml_models.pkl')
        scalers = joblib.load('models/scalers.pkl')
        label_encoders = joblib.load('models/encoders.pkl')
        return True
    return False

@app.route('/predict', methods=['POST'])
def predict():
    """Predict employee performance"""
    try:
        data = request.json
        
        if not models:
            # Try to load models or train if not available
            if not load_models():
                train_models()
        
        # Prepare input data
        features = {
            'experience': float(data.get('experience', 0)),
            'salary': float(data.get('salary', 0)),
            'department': data.get('department', 'Engineering'),
            'attendance': float(data.get('attendance', 0)),
            'taskCompletionRate': float(data.get('taskCompletionRate', 0)),
            'overtime': float(data.get('overtime', 0)),
            'previousRating': float(data.get('previousRating', 0))
        }
        
        # Create DataFrame
        df = pd.DataFrame([features])
        
        # Encode department
        df['department'] = label_encoders['department'].transform([features['department']])
        
        # Scale features
        X = scalers['scaler'].transform(df)
        
        # Use best model for prediction (Random Forest by default)
        best_model_name = metrics.get('bestModel', 'Random Forest')
        model = models.get(best_model_name, models['Random Forest'])
        
        # Predict
        prediction = model.predict(X)
        category = label_encoders['performance'].inverse_transform(prediction)[0]
        
        # Get confidence score
        proba = model.predict_proba(X)[0]
        confidence = max(proba) * 100
        
        return jsonify({
            'category': category,
            'confidence': float(confidence),
            'model': best_model_name
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/compare', methods=['POST'])
def compare():
    """Compare all ML algorithms"""
    try:
        if not models:
            if not load_models():
                train_models()
        
        return jsonify(metrics)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/train', methods=['POST'])
def train():
    """Train models with new data"""
    try:
        metrics = train_models()
        return jsonify({
            'message': 'Training completed successfully',
            **metrics
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/status', methods=['GET'])
def status():
    """Get ML service status"""
    model_count = len(models) if models else 0
    best_model = metrics.get('bestModel', 'Not trained')
    best_accuracy = metrics.get('bestAccuracy', 0) * 100
    
    return jsonify({
        'status': 'available',
        'modelsLoaded': model_count,
        'bestModel': best_model,
        'bestAccuracy': f"{best_accuracy:.2f}%",
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    # Train models on startup
    print("Training initial models...")
    train_models()
    print("Models trained successfully!")
    
    app.run(host='0.0.0.0', port=5001, debug=True)
