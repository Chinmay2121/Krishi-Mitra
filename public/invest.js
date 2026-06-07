document.getElementById('paymentForm').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const amount = document.getElementById('amount').value;
    const cardNumber = document.getElementById('cardNumber').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    
    // Validate fields
    if (!amount || !cardNumber || !expiryDate || !cvv) {
        alert('Please fill in all fields');
        return;
    }
    
    // Send payment data to server
    fetch('/pay', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            amount: parseFloat(amount),
            cardNumber: cardNumber,
            expiryDate: expiryDate,
            cvv: cvv,
            investorUsername: localStorage.getItem('currentUser') || 'Anonymous'
        })
    })
    .then(response => {
        if (response.ok) {
            alert('Investment completed successfully!');
            window.location.href = '/farmerhome';
        } else {
            throw new Error('Investment failed');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Investment failed. Please try again.');
    });
});
$(document).ready(function() {
    // Initialize datepicker
    $("#expiryDate").datepicker({
        dateFormat: "mm/yy",
        changeMonth: true,
        changeYear: true,
        showButtonPanel: true,
        onClose: function(dateText, inst) {
            var month = $("#ui-datepicker-div .ui-datepicker-month option:selected").val();
            var year = $("#ui-datepicker-div .ui-datepicker-year option:selected").val();
            $(this).datepicker('setDate', new Date(year, month, 1));
        },
        beforeShow: function(input, inst) {
            setTimeout(function() {
                inst.dpDiv.css({
                    top: 'auto',
                    left: 'auto',
                    marginLeft: '20px'
                });
            }, 0);
        }
    });

    // Ensure calendar pops up properly
    $('#expiryDate').click(function() {
        $(this).datepicker('show');
    });
});

