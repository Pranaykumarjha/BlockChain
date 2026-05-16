App = {

    web3Provider: null,
    contracts: {},

    init: function() {
        console.log('🚀 Initializing Certificate Addition System...');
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
        console.log('📝 Add Certificate button clicked');

        var productInstance;

        var manufacturerID = document.getElementById('manufacturerID').value;
        var productName = document.getElementById('productName').value;
        var productSN = document.getElementById('productSN').value;
        var productBrand = document.getElementById('productBrand').value;
        var productPrice = document.getElementById('productPrice').value;

        console.log('🏭 Manufacturer ID:', manufacturerID);
        console.log('📄 Product Name:', productName);
        console.log('🔢 Product SN:', productSN);
        console.log('🏷️ Product Brand:', productBrand);
        console.log('💰 Product Price:', productPrice);

        // Validate required fields
        if (!manufacturerID || !productName || !productSN || !productBrand || !productPrice) {
            console.warn('⚠️ Missing required fields');
            alert('Please fill in all required fields.');
            return;
        }

        // Check if web3 is connected
        if (!web3 || !web3.eth) {
            console.error('❌ Web3 not initialized');
            alert('Web3 connection error.');
            return;
        }

        web3.eth.getAccounts(function(error, accounts) {
            if (error) {
                console.error('❌ Error getting accounts:', error);
                alert('Failed to get blockchain accounts.');
                return;
            }

            if (!accounts || accounts.length === 0) {
                console.error('❌ No accounts available');
                alert('No blockchain accounts found.');
                return;
            }

            var account = accounts[0];
            console.log('✅ Using Ganache account:', account);

            console.log('🔄 Converting to hex format...');
            console.log('🔗 Calling contract.addProduct...');

            App.contracts.product.deployed().then(function(instance) {
                productInstance = instance;
                console.log('📋 Contract instance address:', instance.address);
                return productInstance.addProduct(
                    web3.fromAscii(manufacturerID.trim()),
                    web3.fromAscii(productName.trim()),
                    web3.fromAscii(productSN.trim()),
                    web3.fromAscii(productBrand.trim()),
                    productPrice, {from:account});
             }).then(function(result){
                console.log('✅ Certificate added successfully:', result);
                console.log('📝 Certificate creation completed');

                document.getElementById('manufacturerID').value='';
                document.getElementById('productName').value='';
                document.getElementById('productSN').value='';
                document.getElementById('productBrand').value='';
                document.getElementById('productPrice').value='';

            }).catch(function(err){
                console.error('❌ Add certificate transaction failed:', err.message || err);
                alert('Failed to add certificate. Check console for details.');
            });
        });
    }



};

$(function() {

    $(window).load(function() {
        App.init();
    })
})

