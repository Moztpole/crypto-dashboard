from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pyodbc
import pandas as pd
from dotenv import load_dotenv
import os
import struct
from azure.identity import DefaultAzureCredential
load_dotenv()

app = FastAPI(title="Crypto Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_conn():
    # Gets your identity from the az login session — no password needed in code
    credential = DefaultAzureCredential()
    token = credential.get_token("https://database.windows.net/.default")

    # Fabric/SQL Server expects the token in a specific binary format
    token_bytes = token.token.encode("utf-16-le")
    token_struct = struct.pack(f'<I{len(token_bytes)}s', len(token_bytes), token_bytes)

    conn_str = (
        "Driver={ODBC Driver 18 for SQL Server};"
        f"Server={os.getenv('FABRIC_SERVER')};"
        f"Database={os.getenv('FABRIC_DATABASE')};"
        "Encrypt=yes;"
        "TrustServerCertificate=no;"
    )
    # SQL_COPT_SS_ACCESS_TOKEN = 1256
    return pyodbc.connect(conn_str, attrs_before={1256: token_struct})

@app.get("/api/latest")
def get_latest_prices():
    try:
        conn = get_conn()
        df = pd.read_sql(
            "SELECT coin_id, ticker, coin_name, price_usd, market_cap_usd, "
            "volume_24h_usd, pct_change_1h, pct_change_24h, pct_change_7d, "
            "circulating_supply, all_time_high, logo_url, ingested_at "
            "FROM dbo.latest_prices ORDER BY market_cap_usd DESC",
            conn
        )
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/ohlcv/{coin_id}")
def get_ohlcv(coin_id: str, hours: int = 24):
    try:
        conn = get_conn()
        df = pd.read_sql(
            f"SELECT TOP {hours} hour_bucket, [open], high, low, [close], volume "
            f"FROM dbo.hourly_ohlcv WHERE coin_id = '{coin_id}' "
            f"ORDER BY hour_bucket DESC",
            conn
        )
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/summary")
def get_market_summary():
    try:
        conn = get_conn()
        df = pd.read_sql("SELECT * FROM dbo.market_summary", conn)
        return df.to_dict(orient="records")[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/moving-average/{coin_id}")
def get_moving_average(coin_id: str):
    try:
        conn = get_conn()
        df = pd.read_sql(
            f"SELECT TOP 200 coin_id, ticker, ingested_at, price_usd, moving_avg_7d "
            f"FROM dbo.price_moving_averages WHERE coin_id = '{coin_id}' "
            f"ORDER BY ingested_at DESC",
            conn
        )
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/realtime")
def get_realtime_snapshot():
    try:
        conn = get_conn()
        df = pd.read_sql(
            "SELECT ticker, price_usd, open_price, high_24h, low_24h, "
            "price_change, pct_change_24h, volume_24h, trade_count, ingested_at "
            "FROM dbo.realtime_snapshot ORDER BY ticker",
            conn
        )
        return df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}