function signup(){
    const Newusername = document.getElementById("Newusername").value;
    const Newpass = document.getElementById("Newpassword").value;
    
    if (!Newusername || !Newpass) {
        alert("Please fill in all fields");
        return;
    }
    
    // Data is now handled by the form submission to the server
    // The form will POST to /signupfarmer and redirect automatically
}
