from __future__ import annotations

from pathlib import Path
import re
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import HTMLResponse

from app.core.search_engine import SearchEngine
from app.models.schemas import (
    DocumentDetailResponse,
    EvaluationComparisonResponse,
    GraphResponse,
    SearchResponse,
    StatsResponse,
)

router = APIRouter(prefix="/api", tags=["IR Engine"])


def _get_engine(request: Request) -> SearchEngine:
    engine = getattr(request.app.state, "search_engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="Search engine not initialized")
    return engine


def _extract_doc_path(doc: object) -> str | None:
    if isinstance(doc, dict):
        return doc.get("path")
    return getattr(doc, "path", None)


@router.get("/search", response_model=SearchResponse)
def search_documents(
    request: Request,
    q: str = Query(default="", description="Consulta textual del usuario"),
    mode: Literal["tfidf", "pagerank", "hits", "hybrid"] = Query(
        default="hybrid", description="Modo de ranking: tfidf, pagerank, hits o hybrid"
    ),
    alpha: float = Query(
        default=0.7, ge=0.0, le=1.0, description="Peso de TF-IDF en modo hybrid"
    ),
    limit: int = Query(default=10, ge=1, le=100, description="Máximo de resultados"),
) -> SearchResponse:
    engine = _get_engine(request)
    return engine.search(query=q, mode=mode, alpha=alpha, limit=limit)


@router.get("/stats", response_model=StatsResponse)
def get_stats(request: Request) -> StatsResponse:
    engine = _get_engine(request)
    return engine.get_stats()


@router.get("/graph", response_model=GraphResponse)
def get_graph(request: Request) -> GraphResponse:
    engine = _get_engine(request)
    return engine.get_graph()


@router.get("/documents/{doc_id}", response_model=DocumentDetailResponse)
def get_document_detail(request: Request, doc_id: str) -> DocumentDetailResponse:
    engine = _get_engine(request)
    detail = engine.get_document(doc_id)
    if detail is None:
        raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found")
    return detail


@router.get("/documents/{doc_id}/raw", response_class=HTMLResponse)
def get_raw_document(request: Request, doc_id: str) -> HTMLResponse:
    engine = _get_engine(request)
    documents = getattr(engine, "documents", {})
    doc = documents.get(doc_id) if isinstance(documents, dict) else None

    raw_path = _extract_doc_path(doc) if doc is not None else None
    if raw_path is None:
        detail = engine.get_document(doc_id)
        if detail is None:
            raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found")
        raw_path = detail.path

    html_path = Path(raw_path)
    if not html_path.is_absolute():
        html_path = Path("/app") / html_path

    if not html_path.exists():
        raise HTTPException(status_code=404, detail="Archivo HTML no encontrado en disco")

    html_content = html_path.read_text(encoding="utf-8")

    # Mapear nombres de archivo .html a su doc_id para que los enlaces internos funcionen en la pestaña nueva
    slug_to_id: dict[str, str] = {}
    if isinstance(documents, dict):
        for d_id, d_obj in documents.items():
            p = _extract_doc_path(d_obj)
            if p:
                slug_to_id[Path(p).name] = d_id

    def replace_href(match: re.Match[str]) -> str:
        href = match.group(1)
        filename = Path(href).name
        if filename in slug_to_id:
            return f'href="/api/documents/{slug_to_id[filename]}/raw"'
        return match.group(0)

    html_content = re.sub(r'href=["\']([^"\']+\.html)["\']', replace_href, html_content)
    return HTMLResponse(content=html_content)


@router.get("/evaluate", response_model=EvaluationComparisonResponse)
def evaluate_engine(
    request: Request,
    k: int = Query(default=5, ge=1, le=50, description="Corte Top-K para evaluación"),
    alpha: float = Query(
        default=0.7, ge=0.0, le=1.0, description="Peso de TF-IDF en modo hybrid"
    ),
    beta: float = Query(
        default=1.0, gt=0.0, le=5.0, description="Parámetro beta para F-beta"
    ),
) -> EvaluationComparisonResponse:
    engine = _get_engine(request)
    return engine.evaluate(k=k, alpha=alpha, beta=beta)