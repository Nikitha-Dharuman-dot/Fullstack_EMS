from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from routers import auth, employees, departments, attendance, leaves, dashboard

# Create all tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="EmploySync API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "https://niksems.netlify.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(departments.router)
app.include_router(attendance.router)
app.include_router(leaves.router)
app.include_router(dashboard.router)

@app.get("/api/health")
def health():
    return {"status": "OK", "db": "MySQL", "backend": "FastAPI Python"}
