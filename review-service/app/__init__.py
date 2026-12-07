import logging
import os

from dotenv import load_dotenv
from flask import Flask, jsonify

from app.database import init_db
from app.routes.review_routes import review_bp


def create_app():
    load_dotenv()

    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 201 * 1024 * 1024
    app.config["DEBUG"] = os.getenv("FLASK_DEBUG", "0").lower() in {"1", "true", "yes"}
    app.logger.setLevel(logging.INFO)

    init_db()
    app.register_blueprint(review_bp)

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = (
            "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        )
        response.headers["Access-Control-Allow-Headers"] = (
            "Content-Type, Authorization"
        )
        return response

    @app.get("/health")
    def health():
        return jsonify({"status": "ok", "service": "review-service"})

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"message": "Endpoint tidak ditemukan"}), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"message": "Method tidak diizinkan untuk endpoint ini"}), 405

    @app.errorhandler(413)
    def request_too_large(_error):
        return jsonify({"message": "Ukuran total unggahan melebihi batas"}), 413

    return app
