App = {
    web3Provider: null,
    contracts: {},

    init: function() {
        console.log('Initializing Blockchain Certificate Verification System...');
        return App.initWeb3();
    },

    initWeb3: function() {
        console.log('Setting up Web3 connection to Ganache...');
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
        console.log('Loading contract artifact from product.json...');

        $.getJSON('product.json', function(data) {
            console.log('✅ Contract artifact loaded successfully');
            console.log('Contract name:', data.contractName);
            console.log('Contract networks:', Object.keys(data.networks));

            var productArtifact = data;
            App.contracts.product = TruffleContract(productArtifact);
            App.contracts.product.setProvider(App.web3Provider);

            // Get deployed contract address
            App.contracts.product.deployed().then(function(instance) {
                console.log('✅ Contract deployed at address:', instance.address);
                console.log('Available contract methods:', Object.keys(instance).filter(key => typeof instance[key] === 'function'));
            }).catch(function(err) {
                console.error('❌ Failed to get deployed contract:', err.message);
            });

        }).fail(function() {
            console.error('❌ Failed to load product.json artifact file');
        });

        return App.bindEvents();
    },

    bindEvents: function() {

        $(document).on('click','.btn-register',App.getData);
    },

    getData:function(event) {
        event.preventDefault();
        var certificateID = document.getElementById('productSN').value.trim();
        var recruiterCode = document.getElementById('consumerCode').value.trim();

        console.log('🔍 Verify button clicked');
        console.log('📄 Certificate ID entered:', certificateID);
        console.log('👤 Recruiter Code entered:', recruiterCode);

        if (!certificateID || !recruiterCode) {
            console.warn('⚠️ Certificate ID or Recruiter Code is missing');
            document.getElementById('logdata').innerHTML = '<tr><td>❌ Please enter both Certificate ID and Recruiter Code.</td></tr>';
            return;
        }

        var productInstance;
        var certificateHex = web3.fromAscii(certificateID);
        var recruiterHex = web3.fromAscii(recruiterCode);

        console.log('🔄 Converting to hex - Certificate:', certificateHex, 'Recruiter:', recruiterHex);

        // Check if web3 is connected
        if (!web3 || !web3.eth) {
            console.error('❌ Web3 not initialized');
            document.getElementById('logdata').innerHTML = '<tr><td>❌ Web3 connection error.</td></tr>';
            return;
        }

        web3.eth.getAccounts(function(error, accounts) {
            if (error) {
                console.error('❌ Error getting accounts:', error);
                document.getElementById('logdata').innerHTML = '<tr><td>❌ Failed to get blockchain accounts.</td></tr>';
                return;
            }

            if (!accounts || accounts.length === 0) {
                console.error('❌ No accounts available');
                document.getElementById('logdata').innerHTML = '<tr><td>❌ No blockchain accounts found.</td></tr>';
                return;
            }

            var account = accounts[0];
            console.log('✅ Using Ganache account:', account);

            console.log('🔗 Calling contract.verifyProduct...');
            App.contracts.product.deployed().then(function(instance) {
                productInstance = instance;
                console.log('📋 Contract instance address:', instance.address);
                return productInstance.verifyProduct(certificateHex, recruiterHex, {from: account});

            }).then(function(result) {
                console.log('✅ Smart contract verifyProduct returned:', result);

                var t = "";
                var tr = "<tr>";
                if (result) {
                    tr += "<td>✅ Valid Certificate - Verification Successful!</td>";
                    console.log('🎉 Certificate verification: VALID');
                } else {
                    tr += "<td>❌ Invalid Certificate - Verification Failed.</td>";
                    console.log('❌ Certificate verification: INVALID');
                }
                tr += "</tr>";
                t += tr;

                document.getElementById('logdata').innerHTML = t;
                document.getElementById('add').innerHTML = account;
            }).catch(function(err) {
                console.error('❌ verifyProduct transaction failed:', err.message || err);
                document.getElementById('logdata').innerHTML = '<tr><td>❌ Verification failed. Check console for details.</td></tr>';
            });
        });
    }
};

$(function() {
    $(window).load(function() {
        App.init();
    })
})