# Blockchain Certificate Verification System

## Packages Required:-
- Truffle v5.6.7 (core: 5.6.7)
- Ganache v7.5.0
- Solidity v0.5.16 (solc-js)
- Node v15.8.0
- Web3.js v1.7.4
- npm 7.5.1

## Other Requirements:-
1. Any chromium based browser i.e. Chrome
    
## Setup and Testing

### Prerequisites
- Node.js v15.8.0 or higher
- Truffle v5.6.7 or higher
- Ganache v7.5.0 or higher
- Modern web browser (Chrome recommended)

### Installation & Setup

1. **Install Dependencies:**
```bash
npm install
```

2. **Start Ganache:**
   - Open Ganache GUI
   - Create new workspace or use default
   - Ensure RPC Server is `HTTP://127.0.0.1:8545`
   - Network ID should be `5777`

3. **Compile & Deploy Contracts:**
```bash
truffle compile
truffle migrate --reset
```

4. **Start Development Server:**
```bash
npm run dev
```

5. **Access Application:**
   - Open `http://localhost:3002` in browser
   - Check browser console for connection logs

### Testing the Fix

1. **Check Console Logs:**
   - ✅ "Web3 connected to Ganache successfully"
   - ✅ "Contract deployed at address: 0x..."
   - ✅ "Using Ganache account: 0x..."

2. **Test Certificate Addition:**
   - Go to "Add Product" page
   - Fill all fields (Manufacturer ID, Product Name, etc.)
   - Click "Add Certificate"
   - Should see success alert and console logs

3. **Test Certificate Issuance:**
   - Go to "Issue to Student" or "Issue to Recruiter" pages
   - Enter Certificate ID and recipient code
   - Click issue button
   - Should see success message and console logs

4. **Test Certificate Verification:**
   - Go to "Verify Products" page
   - Enter Certificate ID and Recruiter Code
   - Click "Verify"
   - Should show "Valid Certificate" or "Invalid Certificate"

### Troubleshooting

**If transactions fail:**
- Check Ganache is running on port 7545
- Verify contract is deployed (check build/contracts/product.json)
- Check browser console for detailed error messages
- Ensure all form fields are filled

**Common Issues Fixed:**
- ❌ MetaMask dependency removed
- ✅ Direct Ganache connection implemented
- ✅ Enhanced error logging added
- ✅ Contract address validation added
- ✅ Web3 connection testing added
