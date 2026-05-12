from umojapay import UmojaPay

# Initialize the SDK with your keys from the developer portal
# You can find these at http://127.0.0.1:5173/dashboard
api_key = 'YOUR_API_KEY'
api_secret = 'YOUR_API_SECRET'

umoja = UmojaPay(
    api_key=api_key,
    api_secret=api_secret,
    environment='sandbox' # Use 'production' for real money
)

def run_test():
    print("--- Starting UmojaPay Payment Test (Python) ---")
    
    try:
        # Request a USSD Push payment
        response = umoja.request_payment(
            phone="255754123456", 
            amount=5000,
            reference="PY-TEST-001",
            description="Testing Python SDK Integration"
        )
        
        print(f"Status Code: {response.get('status')}")
        print(f"Message: {response.get('message', 'No message')}")
        print(f"Full Response: {response}")
        
    except Exception as e:
        print(f"An error occurred: {str(e)}")

if __name__ == "__main__":
    run_test()
