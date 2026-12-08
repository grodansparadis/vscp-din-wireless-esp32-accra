__mktoLoadForm = (function () {
    var deferred = [];
    window.addEventListener('load', function () {
        var s = document.createElement('script');
        s.src = 'https://info.digikey.com/js/forms2/js/forms2.min.js';
        s.async = true;
        s.addEventListener('load', function () {
            var arr = deferred;
            deferred = undefined;
            arr.forEach(function (d) { d(); });
        });
        document.head.appendChild(s);
    });

    return function (munchkinId, formId, callback) {
        function f() {
            MktoForms2.loadForm('//info.digikey.com/', munchkinId, formId, callback);
        }

        if (deferred) {
            deferred.push(f);
        } else {
            f();
        }
    }
})();

__mktoLoadForm('144-NCB-030', 1625, function (form) {
    //Don't reload stuff and things
    form.onSuccess(function () {
        return false;
    });
    //Use our submit button instead
    var ourSubmitBtn = document.getElementsByClassName('footer-email-button')[0];
    var errorMessageElement = document.getElementsByClassName('footer-email-warning')[0];
    var errorCheckboxElement = document.getElementsByClassName('footer-checkbox-warning')[0];

    var emailEl = document.getElementsByClassName('footer-email-input')[0];
    var checkboxEl = document.getElementById('dk-subscribe-cb1');

    function submitInput() {
        if (!checkboxEl || !checkboxEl.checked) {
            if (errorCheckboxElement) {
                errorCheckboxElement.style.display = 'block';
                checkboxEl.classList.add('dk-checkbox--error');
            }
            return;
        } else {
            errorCheckboxElement.style.display = 'none';
            checkboxEl.classList.remove('dk-checkbox--error');
        }
        var emailInput = emailEl.value;
        if (!emailInput || !emailEl.checkValidity()) {
            errorMessageElement.style.display = 'block';
            emailEl.classList.add('dk-input--error');
            return;
        } else {
            errorMessageElement.style.display = 'none';
            emailEl.classList.remove('dk-input--error');
        }
        form.vals({
            'Email': emailInput,
            'EMS_Language': __headerData.lang,
            'EMS_Country': __headerData.site,
            'EMS_Currency': __headerData.cur, 
            'FORM_Email_Consent': checkboxEl.checked ? 'Yes' : null
        });
        form.submit();

        //Change display status of certain elements
        document.getElementsByClassName('footer-email-confirmation-heading')[0].style.display = 'block';
        document.getElementsByClassName('footer-email-confirmation-text')[0].style.display = 'block';
        ourSubmitBtn.style.display = 'none';
        document.getElementsByClassName('footer-email-heading')[0].style.display = 'none';
        document.getElementsByClassName('footer-email-inputs')[0].style.display = 'none';
        checkboxEl.parentElement.style.display = 'none';
        errorCheckboxElement.style.display = 'none';
        if (window.utag && window.utag.dkLink) {
            utag.dkLink('ref_page_event=Subscribe to Stay Connected');
        }
    }

    ourSubmitBtn.addEventListener('click', submitInput);
    emailEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            submitInput();
        }
    });
});
