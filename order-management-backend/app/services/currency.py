import httpx
from typing import Optional

class CurrencyService:
    BASE_URL = "https://api.exchangerate-api.com/v4/latest"
    
    @staticmethod
    async def get_exchange_rate(from_currency: str = "USD", to_currency: str = "USD") -> Optional[float]:
        """
        Get exchange rate from external API.
        Returns None if API call fails.
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{CurrencyService.BASE_URL}/{from_currency}")
                response.raise_for_status()
                data = response.json()
                return data.get("rates", {}).get(to_currency)
        except Exception as e:
            print(f"Error fetching exchange rate: {e}")
            return None
    
    @staticmethod
    async def convert_to_usd(amount: float, from_currency: str = "USD") -> Optional[float]:
        """
        Convert amount to USD.
        Returns None if conversion fails.
        """
        if from_currency == "USD":
            return amount
        
        rate = await CurrencyService.get_exchange_rate(from_currency, "USD")
        if rate:
            return amount * rate
        return None
