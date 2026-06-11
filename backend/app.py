from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from models import db
from routes.patients import patients_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://localhost:3000"]}})

    db.init_app(app)

    with app.app_context():
        db.create_all()

    app.register_blueprint(patients_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "MIRA API"})

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "error": str(e)}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"success": False, "error": "Internal server error."}), 500

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=app.config["DEBUG"])
