App = {

    web3Provider: null,
    contracts: {},

    init: function() {
        console.log('🚀 Initializing Certificate Issuance to Recruiter System...');
        return App.initWeb3();
    },

    initWeb3: function() {
        console.log('🔧 Setting up Web3 connection to Ganache...');
        App.web3Provider = new Web3.providers.HttpProvider('http://127.0.0.1:7545');
        web3 = new Web3(App.web3Provider);

        // Test the connection using Web3 v0.19 compatible API
        var connected = false;
        if (typeof web3.isConnected === 'function') {
            connected = web3.isConnected();
        } else if (web3.currentProvider && typeof web3.currentProvider.isConnected === 'function') {
            connected = web3.currentProvider.isConnected();
        }

        if (connected) {
            console.log('✅ Web3 connected to Ganache successfully');
            console.log('✅ Using Ganache local provider at http://127.0.0.1:7545');
            return App.initContract();
        }

        console.error('❌ Failed to connect to Ganache. web3.isConnected() returned false.');
        alert('Cannot connect to Ganache. Please ensure Ganache is running on port 7545.');
    },

    initContract: function() {
        console.log('📄 Loading contract artifact from product.json...');

        $.getJSON('product.json', function(data) {
            console.log('✅ Contract artifact loaded successfully');
            console.log('Contract name:', data.contractName);

            var productArtifact = data;
            App.contracts.product = TruffleContract(productArtifact);
            App.contracts.product.setProvider(App.web3Provider);

            // Get deployed contract address
            App.contracts.product.deployed().then(function(instance) {
                console.log('✅ Contract deployed at address:', instance.address);
            }).catch(function(err) {
                console.error('❌ Failed to get deployed contract:', err.message);
            });

        }).fail(function() {
            console.error('❌ Failed to load product.json artifact file');
        });

        return App.bindEvents();
    },

    bindEvents: function() {

        $(document).on('click','.btn-register',App.registerProduct);
    },

    registerProduct: function(event) {
        event.preventDefault();
        console.log('🏢 Issue to Recruiter button clicked');

        var productInstance;
        var productSN = document.getElementById('productSN').value;
        var consumerCode = document.getElementById('consumerCode').value;

        console.log('📋 Certificate ID entered:', productSN);
        console.log('🏢 Recruiter Code entered:', consumerCode);

        if (!productSN || !consumerCode) {
            console.warn('⚠️ Certificate ID or Recruiter Code is missing');
            var statusEl = document.getElementById('transactionStatus');
            if (statusEl) {
                statusEl.innerText = 'Please enter both Certificate ID and Recruiter Code.';
                statusEl.className = 'alert alert-warning';
            }
            return;
        }

        console.log('🔄 Converting to hex - Certificate:', web3.fromAscii(productSN.trim()), 'Recruiter:', web3.fromAscii(consumerCode.trim()));

        // Check if web3 is connected
        if (!web3 || !web3.eth) {
            console.error('❌ Web3 not initialized');
            var statusEl = document.getElementById('transactionStatus');
            if (statusEl) {
                statusEl.innerText = 'Web3 connection error.';
                statusEl.className = 'alert alert-danger';
            }
            return;
        }

        web3.eth.getAccounts(function(error, accounts) {
            if (error) {
                console.error('❌ Error getting accounts:', error);
                var statusEl = document.getElementById('transactionStatus');
                if (statusEl) {
                    statusEl.innerText = 'Failed to get blockchain accounts.';
                    statusEl.className = 'alert alert-danger';
                }
                return;
            }

            if (!accounts || accounts.length === 0) {
                console.error('❌ No accounts available');
                var statusEl = document.getElementById('transactionStatus');
                if (statusEl) {
                    statusEl.innerText = 'No blockchain accounts found.';
                    statusEl.className = 'alert alert-danger';
                }
                return;
            }

            var account = accounts[0];
            console.log('✅ Using Ganache account:', account);

            console.log('🔗 Calling contract.sellerSellProduct...');
            App.contracts.product.deployed().then(function(instance) {
                productInstance = instance;
                console.log('📋 Contract instance address:', instance.address);
                return productInstance.sellerSellProduct(
                    web3.fromAscii(productSN.trim()),
                    web3.fromAscii(consumerCode.trim()),
                    { from: account });
            }).then(function(result) {
                console.log('✅ Transaction success:', result);
                console.log('🏢 Certificate issued successfully to recruiter');
                var statusEl = document.getElementById('transactionStatus');
                if (statusEl) {
                    statusEl.innerText = 'Certificate issued successfully to recruiter.';
                    statusEl.className = 'alert alert-success';
                }
            }).catch(function(err) {
                console.error('❌ Transaction failed:', err.message || err);
                var statusEl = document.getElementById('transactionStatus');
                if (statusEl) {
                    statusEl.innerText = 'Transaction failed. Please check Ganache connection and try again.';
                    statusEl.className = 'alert alert-danger';
                }
            });
        });
    }
};

$(function() {

    $(window).load(function() {
        App.init();
    })
})