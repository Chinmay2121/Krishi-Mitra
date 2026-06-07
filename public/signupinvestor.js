function signup1(){
    const Newusername1 = document.getElementById("Newusername1").value;
    const Newpass1 = document.getElementById("Newpassword1").value;
    
    if (!Newusername1 || !Newpass1) {
        alert("Please fill in all fields");
        return;
    }
    
    // Data is now handled by the form submission to the server
    // The form will POST to /signupinvestor and redirect automatically
}
