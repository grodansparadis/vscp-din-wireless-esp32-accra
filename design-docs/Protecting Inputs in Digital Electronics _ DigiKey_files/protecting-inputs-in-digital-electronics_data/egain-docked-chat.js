(function (window) {
    var HTML_FILE_NAME = "index.html";

    _getScriptAttributes = function () {
        var scriptElement = this.window.document.querySelector("script#egain-docked-chat-async");
        return scriptElement && scriptElement.dataset;
    }

    _isAiAgent = function () {
        var scriptParameters = _getScriptAttributes();
        return scriptParameters && scriptParameters.agentid;
    }

    if (_isAiAgent()) {
        // eGain ai agent
        var egainDockAi = window.egainDockAi || {};

        var scriptAttributes = _getScriptAttributes();
        egainDockAi.scriptParameters = scriptAttributes || {};
        function StorageUtil(storageType) {
            this.storageType = storageType ? storageType : 'localStorage';
        }
        StorageUtil.prototype.getStorageKey = function (key, skipPrefix) {
            if (skipPrefix) {
                return key;
            }
            var tenantAlias = getTenantAlias();
            this.storageKeyPrefix = tenantAlias ? tenantAlias + "_" : '';
            return this.storageKeyPrefix + key;
        }
        StorageUtil.prototype._getStorageType = function (requiredStorageType, IsConfidential) {
            return (true === MultiSubDomainSupport.IsRequired && true !== IsConfidential) ? MultiSubDomainSupport.StorageType
                : this._getRequiredStorageType(requiredStorageType);
        };
        StorageUtil.prototype._getRequiredStorageType = function (requiredStorageType) {
            return requiredStorageType ? requiredStorageType : this.storageType;
        };
        StorageUtil.prototype.getValue = function (key, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            key = this.getStorageKey(key);
            try {
                switch (storage) {
                    case "localStorage":
                        return window.localStorage.getItem(key);
                        break;
                    case "sessionStorage":
                        return window.sessionStorage.getItem(key);
                        break;
                    case "cookie":
                        return getCookie(key);
                        break;
                    default:
                        return null;
                        break;
                }
            } catch (e) {
                console.log('Storage is not supported.');
                return null;
            }
        };
        StorageUtil.prototype.getValues = function (keyArr, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            var result = {};
            try {
                for (var i in keyArr) {
                    var key = keyArr[i];
                    if (key) {
                        key = this.getStorageKey(key);
                        switch (storage) {
                            case "localStorage":
                                result[key] = window.localStorage.getItem(key);
                                break;
                            case "sessionStorage":
                                result[key] = window.sessionStorage.getItem(key);
                                break;
                            case "cookie":
                                result[key] = getCookie(key);
                                break;
                            default:
                                break;
                        }
                    }
                }
            } catch (e) {
                console.log('Storage is not supported.');
            }
            return result;
        };
        StorageUtil.prototype.setValue = function (key, value, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            key = this.getStorageKey(key);
            try {
                switch (storage) {
                    case "localStorage":
                        window.localStorage.setItem(key, value);
                        MultiSubDomainSupport.settingInStorage(key, value, storage);
                        break;
                    case "sessionStorage":
                        window.sessionStorage.setItem(key, value);
                        MultiSubDomainSupport.settingInStorage(key, value, storage);
                        break;
                    case "cookie":
                        setCookie(key, value, this._getRequiredStorageType(storageType), IsConfidential);
                        break;
                    default:
                        break;
                }
            } catch (e) {
                console.log('Storage is not supported.');
            }
        };
        StorageUtil.prototype.setValues = function (keyValuePairs, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            var keys = Object.keys(keyValuePairs);
            for (var i in keys) {
                var key = keys[i];
                if (key) {
                    key = this.getStorageKey(key);
                    switch (storage) {
                        case "localStorage":
                            window.localStorage[key] = keyValuePairs[key];
                            MultiSubDomainSupport.settingInStorage(key, keyValuePairs[key], storage);
                            break;
                        case "sessionStorage":
                            window.sessionStorage[key] = keyValuePairs[key];
                            MultiSubDomainSupport.settingInStorage(key, keyValuePairs[key], storage);
                            break;
                        case "cookie":
                            setCookie(key, keyValuePairs[key], this._getRequiredStorageType(storageType), IsConfidential);
                            break;
                        default:
                            break;
                    }
                }
            }
        };
        StorageUtil.prototype.deleteValue = function (key, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            if (key) {
                key = this.getStorageKey(key);
                switch (storage) {
                    case "localStorage":
                        window.localStorage.removeItem(key);
                        MultiSubDomainSupport.removingFromStorage(key, storage);
                        break;
                    case "sessionStorage":
                        window.sessionStorage.removeItem(key);
                        MultiSubDomainSupport.removingFromStorage(key, storage);
                        break;
                    case "cookie":
                        deleteCookie(key);
                        break;
                    default:
                        break;
                }
            }
        };
        StorageUtil.prototype.deleteValues = function (keyArr, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            for (var i in keyArr) {
                var key = keyArr[i];
                if (key) {
                    key = this.getStorageKey(key);
                    switch (storage) {
                        case "localStorage":
                            window.localStorage.removeItem(key);
                            MultiSubDomainSupport.removingFromStorage(key, storage);
                            break;
                        case "sessionStorage":
                            window.sessionStorage.removeItem(key);
                            MultiSubDomainSupport.removingFromStorage(key, storage);
                            break;
                        case "cookie":
                            deleteCookie(key);
                            break;
                        default:
                            break;
                    }
                }
            }
        };

        var getUrlParameter = function (name) {
            var ret = null;
            if (name && "string" === typeof name) {
                name = name.replace(/[\[]/, "\\\[").replace(/[\]]/, "\\\]");
                var regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
                var results = regex.exec(location.search);
                if (results && 2 <= results.length) {
                    ret = decodeURIComponent(results[1].replace(/\+/g, " "));
                }
            }
            return ret;
        };
        var document = window.document;
        var isSafari = !!navigator.userAgent.match(/Version\/[\d\.]+.*Safari/);
        var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        var android = /android/i.test(navigator.userAgent);
        var isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
        var bannerIdTemp = "";
        /*
         * A non-empty default class has to be provided else an error will be thrown and no class will be added
         */
        var minimizedChatClass = "egain-minimized";
        var minimizedVaClass = "egain-minimized-va";
        var maximizedClass = "egain-maximized";
        var launchChatClass = "egain-launch-chat";
        var launchVaClass = "egain-launch-va";
        var launchHoverClass = "egain-launch-hover";
        var maximizedDockWindowPositionClass = "eg-maximized-right-bottom";
        var minimizedButtonPositionClass = "eg-minimized-right-bottom";
        var launchButtonPositionClass = "eg-launch-right-bottom";
        var animationClass = "eg-animate";
        var hoverClass = "eg-hover";

        function getTenantAlias() {
            var url = window.location.href;
            var regex = /https?:\/\/[^\/]+\/([^\/]+)\/system/;
            var match = url.match(regex);
            return match ? match[1] : null;
        }

        /*
         * Function to get value for a cookie.
         * It is an enhanced version of the function on https://stackoverflow.com/questions/10730362/get-cookie-by-name
         * It resolves three issues: multiple cookies set with same name
         * and get the value of the first cookie if two or more cookies are set with the same name
         * and it can handle regex reserved characters that otherwise create issue if regular expression is being used.
         * @param {type} name. Non-empty String. Name of the cookie
         * @returns {unresolved} String. Value of the first cookie with the same name if found else null.
         */
        var getCookie = function (name) {
            var cookieVal = null;
            if (name && "string" === typeof name) {
                var allCookiesString = document.cookie;
                var cookiesString = "; " + allCookiesString;
                var parts = cookiesString.split("; " + name + "=");
                //Remove the first element as it is empty
                parts.shift();
                if (1 <= parts.length) {
                    cookieVal = parts.shift().split(";").shift();
                }
            }
            return cookieVal;
        };
        /*
         * Function to set a cookie depending upon the storage type as required
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @param {type} value. String, value of the cookie. If not string then the cookie will not be created.
         * @param {type} storageType. String, storage type required.
         * @returns {Boolean} true if cookie is created else false.
         */
        var setCookie = function (name, value, storageType, IsConfidential) {
            /*
             * If the storageType is localStorage
             * then set the expiry period to 1 hour to create the persitent cookie
             * else create the session cookie
             * 3600000 milli seconds = 1 * 60 * 60 * 1000 (1 hour)
             */
            var expiryPeriod = ("localStorage" === storageType) ? 3600000 : null;
            return setCookieWithExpiryPeriod(name, value, expiryPeriod, IsConfidential);
        };
        /*
         * Function to set a cookie.
         * It is an enhanced version of the function on https://www.w3schools.com/js/js_cookies.asp
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @param {type} value. String, value of the cookie. If not string then the cookie will not be created.
         * @param {type} expiryPeriod. Number, cookie expiry period in milliseconds. If invalid then it will be created as a session cookie.
         * @returns {Boolean} true if cookie is created else false.
         */
        var setCookieWithExpiryPeriod = function (name, value, expiryPeriod, IsConfidential) {
            var cookieSet = false;
            var isSecure = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.IsCookieSecured : false;
            var canCookieBeCreated = (true !== IsConfidential || true === isSecure);
            if (true === canCookieBeCreated && name && "string" === typeof name && "string" === typeof value) {
                var domainString = "";
                var domain = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.CookieParentDomain : null;
                if (domain && "string" === typeof domain) {
                    domainString = "; domain=" + domain;
                }
                var pathString = "";
                var path = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.CookiePath : null;
                if (path && "string" === typeof path) {
                    pathString = "; path=" + path;
                }
                var expires = "";
                if ("number" === typeof expiryPeriod) {
                    var date = new Date();
                    date.setTime(date.getTime() + (expiryPeriod));
                    expires = "; expires=" + date.toUTCString();
                }
                var secureString = "";
                if (true === isSecure) {
                    secureString = "; secure";
                }
                document.cookie = name + "=" + value + domainString + pathString + expires + secureString;
                cookieSet = true;
            }
            return cookieSet;
        };
        /*
         * Function to delete a cookie.
         * It is an enhanced version of the function on https://www.w3schools.com/js/js_cookies.asp
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @returns {Boolean} true if cookie is deleted else false.
         */
        var deleteCookie = function (name) {
            var deleted = false;
            if (name && "string" === typeof name) {
                /*
                 * Setting the expiry period to one week in past to delete it
                 * 604800000 milli seconds = 1 * 7 * 24 * 60 * 60 * 1000 (1 week)
                 */
                var expiryPeriod = -604800000;
                setCookieWithExpiryPeriod(name, "", expiryPeriod);
                deleted = true;
            }
            return deleted;
        };
        /* This is the domain of egain instance chat would be deployed to*/

        // created clone of egainDockChat object for using it in _resetExistingParams(), as egainDockChat gets override in _setParamsForExistingChat method.
        var existingEgainDockParams = JSON.parse(JSON.stringify(egainDockAi));

        egainDockAi.egainDockChatParameters = {};
        egainDockAi.eglvchathandle = null;

        egainDockAi.isChatClosed = true;
        egainDockAi.isChatInitPage = false;

        egainDockAi.isAiAgentInPreviewMode = function () {
            return egainDockAi.aiAgentDetails
                && egainDockAi.aiAgentDetails.additionalParameters
                && egainDockAi.aiAgentDetails.additionalParameters.preview === "true";
        };


        // Function to trigger jump animation then expansion - defined early to prevent race conditions
        var triggerFloatingBubbleAnimation = function (message) {
            // Check if user has already clicked (chat is launching)
            if (egainDockAi.chatLaunching || egainDockAi.isAiAgentInPreviewMode()) {
                return;
            }

            // Get the iframe element from parent window
            var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');

            // First: Jump animation
            if (buttonFrame) {
                buttonFrame.classList.add('jump');

                // Remove jump class after animation completes
                setTimeout(function () {
                    buttonFrame.classList.remove('jump');
                }, 500);
            }

            // After jump animation completes, create dynamic greeting button
            setTimeout(function () {
                // Check again if user has clicked during jump animation
                if (egainDockAi.chatLaunching) {
                    return;
                }

                var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');
                var frameDoc = buttonFrame.contentDocument || buttonFrame.contentWindow.document;

                // Get the position class from the button frame and apply it to the body
                var positionClass = buttonFrame.classList.contains('left-bottom') ? 'left-bottom' : 'right-bottom';
                frameDoc.body.classList.add("egain-dynamic-greeting-button-body", positionClass);

                // Check if bubble already exists and remove it
                var existingBubble = frameDoc.querySelector('.egain-dynamic-greeting-bubble');
                if (existingBubble) {
                    existingBubble.remove();
                }

                // Create the floating bubble
                var bubbleElement = document.createElement('div');
                bubbleElement.classList.add('egain-dynamic-greeting-bubble', positionClass);
                bubbleElement.setAttribute('tabindex', '0');
                bubbleElement.setAttribute('role', 'button');
                // Accessible name from visible message span; no aria-label to avoid duplicate announcement

                // Create close button
                var closeButton = document.createElement('button');
                closeButton.classList.add('egain-dynamic-greeting-close');
                egainDockAi.translations && egainDockAi.translations.EG_ARIA_CLOSE_GREETING && closeButton.setAttribute('aria-label', egainDockAi.translations.EG_ARIA_CLOSE_GREETING);
                closeButton.setAttribute('type', 'button');

                var handleClose = function (e) {
                    e.stopPropagation();
                    bubbleElement.classList.add('closing');
                    if (buttonFrame) {
                        buttonFrame.classList.add('collapsing');
                    }
                    setTimeout(function () {
                        bubbleElement.remove();
                    }, 250);
                };
                closeButton.addEventListener('click', handleClose);
                closeButton.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleClose(e);
                    }
                });
                bubbleElement.appendChild(closeButton);

                // Create message span
                var messageSpan = document.createElement('span');
                messageSpan.classList.add('dynamic-greeting-text-wrapper');

                var position = egainDockAi.aiAgentDetails.brandDetails.position;
                if (position === 'left-bottom') {
                    messageSpan.classList.add('text-left');
                } else {
                    messageSpan.classList.add('text-right');
                }

                messageSpan.textContent = message;
                messageSpan.setAttribute('title', message);

                bubbleElement.appendChild(messageSpan);

                // Function to launch chat
                var launchChat = function (e) {
                    // Don't launch if clicking the close button
                    if (e.target === closeButton || e.target.closest('.egain-dynamic-greeting-close')) {
                        return;
                    }

                    if (egainDockAi.scriptParameters.preview !== "true") {
                        egainDockAi.chatLaunching = true;
                        bubbleElement.classList.add('closing');
                        setTimeout(function () {
                            bubbleElement.remove();
                        }, 250);

                        egainDockAi.sendCustomMessage({
                            "key": "maximize_toggle",
                            "caller": "DOCKED_CHAT_LAUNCH"
                        });
                    }
                };

                bubbleElement.addEventListener('click', launchChat);
                bubbleElement.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        launchChat(e);
                    }
                });

                if (egainDockAi.aiAgentDetails.brandDetails.usermessagecolor) {
                    frameDoc.documentElement.style.setProperty('--brand-color', egainDockAi.aiAgentDetails.brandDetails.usermessagecolor);
                    frameDoc.documentElement.style.setProperty('--brand-dynamic-greeting-fg-color', egainDockAi.aiAgentDetails.brandDetails.dynamicGreetingForegroundColor);
                }

                frameDoc.body.insertBefore(bubbleElement, frameDoc.body.firstChild);

                // Animate bubble appearance
                setTimeout(function () {
                    bubbleElement.classList.add('open');
                }, 50);

            }, 500);
        };

        // Store the animation function globally so it can be called from anywhere
        egainDockAi.triggerFloatingBubbleAnimation = triggerFloatingBubbleAnimation;

        function createDynamicGreetingBubbleFrame(dynamicgreetingMessage) {
            // Check if chat widget is already open - don't create greeting if chat is open
            var chatWrapper = document.getElementById('egain-chat-wrapper');
            var isChatMaximized = chatWrapper && chatWrapper.classList && chatWrapper.classList.contains('egain-maximized');
            if (isChatMaximized || egainDockAi.chatLaunching) {
                return; // Chat is already maximized, don't create greeting
            }

            // Check chat window state from storage
            var egChatWindowState = storageUtil.getValue("egChatWindowState", "sessionStorage");
            if (egChatWindowState === "true") {
                return; // Chat window is open, don't create greeting
            }

            // Retry logic to wait for button iframe to be ready
            var retryCount = 0;
            var maxRetries = 10;
            var retryInterval = 100; // 100ms between retries

            var tryCreateGreetingFrame = function () {
                // Get the button iframe to position the greeting iframe relative to it
                var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');

                // Check if button iframe exists and is loaded
                if (!buttonFrame) {
                    retryCount++;
                    if (retryCount < maxRetries) {
                        setTimeout(tryCreateGreetingFrame, retryInterval);
                    }
                    return;
                }

                // Ensure button iframe has loaded content
                try {
                    var buttonFrameDoc = buttonFrame.contentDocument || buttonFrame.contentWindow.document;
                    if (!buttonFrameDoc || !buttonFrameDoc.body) {
                        retryCount++;
                        if (retryCount < maxRetries) {
                            setTimeout(tryCreateGreetingFrame, retryInterval);
                        }
                        return;
                    }
                     
                    // Check if button is actually rendered inside the iframe (not just iframe exists)
                    var launchButton = buttonFrameDoc.getElementById('egain-chat-floating-launch-button');
                    if (!launchButton) {
                        retryCount++;
                        if (retryCount < maxRetries) {
                            setTimeout(tryCreateGreetingFrame, retryInterval);
                        }
                        return;
                    }
                    
                    // Ensure button frame has valid dimensions (is positioned and rendered)
                    var buttonRect = buttonFrame.getBoundingClientRect();
                    if (!buttonRect || buttonRect.width === 0 || buttonRect.height === 0) {
                        retryCount++;
                        if (retryCount < maxRetries) {
                            setTimeout(tryCreateGreetingFrame, retryInterval);
                        }
                        return;
                    }
                } catch (e) {
                    // Cross-origin or not ready yet, retry
                    retryCount++;
                    if (retryCount < maxRetries) {
                        setTimeout(tryCreateGreetingFrame, retryInterval);
                    }
                    return;
                }

                // Check if greeting iframe already exists and remove it
                var existingGreetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                if (existingGreetingFrame) {
                    existingGreetingFrame.remove();
                }

                // Get position from button frame
                var positionClass = buttonFrame.classList.contains('left-bottom') ? 'left-bottom' : 'right-bottom';

                // Add jump animation to the launch button frame BEFORE creating greeting iframe
                buttonFrame.classList.add('jump');

                // Wait for jump animation to finish (500ms) before creating dynamic greeting iframe
                setTimeout(function () {
                    buttonFrame.classList.remove('jump');
                    createGreetingIframe(buttonFrame, positionClass, dynamicgreetingMessage);
                }, 500);
            }

            function createGreetingIframe(buttonFrame, positionClass, dynamicgreetingMessage) {
                if (!buttonFrame) {
                    return;
                }

                // Create new iframe for dynamic greeting bubble
                var greetingIFrame = document.createElement('iframe');
                greetingIFrame.id = "egain-chat-dynamic-greeting-frame";
                greetingIFrame.setAttribute('title', dynamicgreetingMessage); // Use dynamic greeting message as title
                greetingIFrame.setAttribute('tabindex', '0'); // Make iframe focusable so content inside can receive focus
                greetingIFrame.setAttribute('aria-label', dynamicgreetingMessage); // Screen reader accessible label
                greetingIFrame.style.border = '0';
                greetingIFrame.style.background = 'transparent';
                greetingIFrame.style.position = 'fixed';
                greetingIFrame.style.zIndex = '999999997';
                greetingIFrame.classList.add(positionClass);

                // Function to forward focus to content inside iframe
                var forwardFocusToContent = function () {
                    try {
                        var frameDoc = greetingIFrame.contentDocument || greetingIFrame.contentWindow.document;
                        if (frameDoc) {
                            var greetingBubble = frameDoc.querySelector('.egain-dynamic-greeting-bubble');
                            if (greetingBubble) {
                                // Use setTimeout to ensure focus happens after iframe focus
                                setTimeout(function () {
                                    greetingBubble.focus();
                                }, 0);
                            }
                        }
                    } catch (e) {
                        // Cross-origin or not ready
                        console.log('Could not forward focus to iframe content:', e);
                    }
                };

                // When iframe receives focus, focus the content inside
                greetingIFrame.addEventListener('focus', forwardFocusToContent);

                // Get button frame position to position greeting iframe above it
                var buttonRect = buttonFrame.getBoundingClientRect();
                var buttonBottom = buttonRect.bottom;
                var buttonTop = buttonRect.top;
                var buttonHeight = buttonRect.height;

                // Calculate position: button top - some gap (e.g., 10px gap)
                var gapBetweenFrames = 0;
                var greetingBottom = window.innerHeight - buttonTop + gapBetweenFrames;

                // Position the greeting iframe above the button iframe
                if (positionClass === 'left-bottom') {
                    greetingIFrame.style.left = buttonRect.left + 'px';
                    greetingIFrame.style.bottom = greetingBottom + 'px';
                } else {
                    greetingIFrame.style.right = (window.innerWidth - buttonRect.right) + 'px';
                    greetingIFrame.style.bottom = greetingBottom + 'px';
                }

                // Set iframe initial dimensions - start with height 0 to avoid glitch, will be adjusted to content size after load
                // Responsive max-width based on screen size
                var isSmallScreen = window.innerWidth <= 480;
                var maxWidthValue = isSmallScreen ? (window.innerWidth - 20) + 'px' : '332px';
                
                greetingIFrame.style.width = 'auto';
                greetingIFrame.style.height = '0px';
                greetingIFrame.style.maxWidth = maxWidthValue;
                greetingIFrame.style.minWidth = '85px';
                greetingIFrame.style.overflow = 'visible';
                greetingIFrame.style.transition = 'height 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)'; // Smooth spring transition when resizing

                // Append iframe to DOM first so animation can start
                var targetElementSelector = egainDockAi.scriptParameters && egainDockAi.scriptParameters.target;
                var targetDom = targetElementSelector && document.querySelector(targetElementSelector) ? document.querySelector(targetElementSelector) : document.body;

                // Insert before button frame if it exists, otherwise append
                if (buttonFrame && buttonFrame.parentNode) {
                    buttonFrame.parentNode.insertBefore(greetingIFrame, buttonFrame);
                } else {
                    targetDom.appendChild(greetingIFrame);
                }

                // Initialize iframe with blank document using srcdoc
                greetingIFrame.srcdoc = '<!DOCTYPE html><html><head></head><body></body></html>';

                // Set up iframe content
                greetingIFrame.onload = function () {
                    try {
                        var greetingFrameDoc = greetingIFrame.contentDocument || greetingIFrame.contentWindow.document;
                        if (!greetingFrameDoc || !greetingFrameDoc.body) {
                            console.warn('Dynamic greeting iframe document not ready');
                            return;
                        }

                        // Add CSS link - use the same approach as button iframe
                        var templateName = egainDockAi.Template ? egainDockAi.Template.toLowerCase() : (egainDockAi.scriptParameters && egainDockAi.scriptParameters.templateName || 'mirage');
                        var cssLink = egainDockAi.serverURL + "/templates/chat/" + templateName + "/css/iframe-style.css";
                        var link = greetingFrameDoc.createElement('link');
                        link.rel = 'stylesheet';
                        link.type = 'text/css';
                        link.href = cssLink;
                        greetingFrameDoc.head.appendChild(link);

                        // Style the html element to prevent scrollbars
                        greetingFrameDoc.documentElement.style.overflow = 'hidden';

                        // Style the body to align content to bottom right or left based on position
                        greetingFrameDoc.body.style.margin = '0';
                        greetingFrameDoc.body.style.padding = '8px'; // Padding to accommodate animations (translateY, scale)
                        greetingFrameDoc.body.style.paddingTop = '14px'; // Padding to accommodate close button
                        greetingFrameDoc.body.style.display = 'flex';
                        greetingFrameDoc.body.style.flexDirection = 'column';
                        greetingFrameDoc.body.style.justifyContent = 'flex-end'; // Align to bottom
                        // Align to right when position is right-bottom, left when position is left-bottom
                        greetingFrameDoc.body.style.alignItems = positionClass === 'right-bottom' ? 'flex-end' : 'flex-start';
                        greetingFrameDoc.body.style.minHeight = 'auto'; // Allow body to grow naturally
                        greetingFrameDoc.body.style.height = 'auto'; // Allow body to grow naturally instead of 100%
                        greetingFrameDoc.body.style.width = '100%';
                        greetingFrameDoc.body.style.boxSizing = 'border-box';
                        greetingFrameDoc.body.style.overflow = 'visible';
                        greetingFrameDoc.body.classList.add(positionClass);

                        // Create greeting div with hello text
                        var greetingDiv = greetingFrameDoc.createElement('div');
                        greetingDiv.classList.add('egain-dynamic-greeting-bubble', positionClass, 'open');
                        // Set aria-live on body to announce when greeting appears
                        // Landmark role on greetingDiv so all content is contained by a landmark
                        greetingDiv.setAttribute('role', 'complementary');
                        // Accessible name from the greeting text span only (not the close button)
                        greetingDiv.setAttribute('aria-labelledby', 'dynamic-greeting-text');
                        // aria-live to announce the greeting when it appears
                        greetingDiv.setAttribute('aria-live', 'polite');
                        // aria-atomic false so screen reader only announces the text, not the close button
                        greetingDiv.setAttribute('aria-atomic', 'false');
                        // Bubble sizes to content, with max constraints
                        greetingDiv.style.setProperty('width', 'auto', 'important');
                        greetingDiv.style.setProperty('max-width', '100%', 'important');
                        greetingDiv.style.setProperty('max-height', '87px', 'important'); // Constrain height (3 lines max)
                        greetingDiv.style.setProperty('box-sizing', 'border-box', 'important');

                        // Add dynamic greeting text
                        var dynamicGreetingText = greetingFrameDoc.createElement('span');
                        dynamicGreetingText.id = 'dynamic-greeting-text'; // ID for aria-describedby reference
                        dynamicGreetingText.classList.add('dynamic-greeting-text-wrapper');
                        // Text wraps when needed
                        dynamicGreetingText.style.setProperty('white-space', 'normal', 'important');
                        dynamicGreetingText.style.setProperty('display', '-webkit-box', 'important');
                        dynamicGreetingText.style.setProperty('-webkit-box-orient', 'vertical', 'important');
                        dynamicGreetingText.style.setProperty('-webkit-line-clamp', '3', 'important');
                        dynamicGreetingText.style.setProperty('overflow', 'hidden', 'important');
                        dynamicGreetingText.style.setProperty('text-overflow', 'ellipsis', 'important');
                        dynamicGreetingText.style.setProperty('word-wrap', 'break-word', 'important');
                        dynamicGreetingText.textContent = dynamicgreetingMessage;

                        // Create close button
                        var closeButton = greetingFrameDoc.createElement('button');
                        closeButton.classList.add('egain-dynamic-greeting-close');
                        if (egainDockAi.translations && egainDockAi.translations.EG_ARIA_CLOSE_GREETING) {
                            closeButton.setAttribute('aria-label', egainDockAi.translations.EG_ARIA_CLOSE_GREETING);
                        }
                        closeButton.setAttribute('type', 'button');

                        var handleClose = function (e) {
                            e.stopPropagation();
                            greetingDiv.classList.add('closing');
                            setTimeout(function () {
                                var greetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                                if (greetingFrame) {
                                    greetingFrame.remove();
                                }
                            }, 250);
                        };
                        closeButton.addEventListener('click', handleClose);
                        closeButton.addEventListener('keydown', function (e) {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleClose(e);
                            }
                        });
                        // Hide greeting text from screen reader when close button is focused
                        // so it only announces "Close greeting, button"
                        closeButton.addEventListener('focus', function () {
                            greetingDiv.removeAttribute('aria-labelledby');
                            dynamicGreetingText.setAttribute('aria-hidden', 'true');
                        });
                        closeButton.addEventListener('blur', function () {
                            greetingDiv.setAttribute('aria-labelledby', 'dynamic-greeting-text');
                            dynamicGreetingText.removeAttribute('aria-hidden');
                        });

                        // Function to launch chat when bubble is clicked
                        var launchChat = function (e) {
                            // Don't launch if clicking the close button
                            if (e.target === closeButton || e.target.closest('.egain-dynamic-greeting-close')) {
                                return;
                            }

                            if (egainDockAi.scriptParameters && egainDockAi.scriptParameters.preview !== "true") {
                                egainDockAi.chatLaunching = true;
                                greetingDiv.classList.add('closing');
                                setTimeout(function () {
                                    var greetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                                    if (greetingFrame) {
                                        greetingFrame.remove();
                                    }
                                }, 250);

                                egainDockAi.sendCustomMessage({
                                    "key": "maximize_toggle",
                                    "caller": "DOCKED_CHAT_LAUNCH"
                                });
                            }
                        };

                        // Add click and keyboard event listeners to launch chat
                        greetingDiv.addEventListener('click', launchChat);
                        greetingDiv.addEventListener('keydown', function (e) {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                launchChat(e);
                            }
                        });

                        // Make bubble focusable for keyboard navigation
                        greetingDiv.setAttribute('tabindex', '0');

                        // After content is added, check if we need to enable wrapping for long text
                        setTimeout(function () {
                            var bubbleRect = greetingDiv.getBoundingClientRect();
                            var textRect = dynamicGreetingText.getBoundingClientRect();
                            // If text width exceeds available space (accounting for padding: 332px - 32px = 300px), enable wrapping
                            if (textRect.width > 300) {
                                dynamicGreetingText.style.setProperty('white-space', 'normal', 'important');
                                dynamicGreetingText.style.setProperty('display', '-webkit-box', 'important');
                                dynamicGreetingText.style.setProperty('-webkit-box-orient', 'vertical', 'important');
                                dynamicGreetingText.style.setProperty('-webkit-line-clamp', '3', 'important');
                                dynamicGreetingText.style.setProperty('line-clamp', '3', 'important');
                                dynamicGreetingText.style.setProperty('word-wrap', 'break-word', 'important');
                                dynamicGreetingText.style.setProperty('word-break', 'break-word', 'important');
                            }
                        }, 50);

                        greetingDiv.appendChild(dynamicGreetingText);
                        greetingDiv.appendChild(closeButton);
                        greetingFrameDoc.body.appendChild(greetingDiv);

                        // Ensure the greeting bubble can receive focus after content is loaded
                        // This helps with keyboard navigation when iframe receives focus
                        setTimeout(function () {
                            try {
                                // Make sure the bubble is focusable
                                if (!greetingDiv.hasAttribute('tabindex')) {
                                    greetingDiv.setAttribute('tabindex', '0');
                                }
                            } catch (e) {
                                console.log('Could not set tabindex on greeting bubble:', e);
                            }
                        }, 100);

                        // Wait for content to render, then resize iframe to fit the bubble element including padding
                        setTimeout(function () {
                            // Get the bubble element's actual rendered dimensions
                            var bubbleRect = greetingDiv.getBoundingClientRect();
                            var bubbleHeight = bubbleRect.height;
                            var bubbleWidth = bubbleRect.width;

                            // Get close button dimensions (it's absolutely positioned, might overflow)
                            var closeButton = greetingFrameDoc.querySelector('.egain-dynamic-greeting-close');
                            var closeButtonHeight = 0;
                            var closeButtonTop = 0;
                            if (closeButton) {
                                var closeButtonRect = closeButton.getBoundingClientRect();
                                closeButtonHeight = closeButtonRect.height || 24; // Default 24px from CSS
                                // Close button is positioned at top: -10px, so we need extra space at top
                                closeButtonTop = 8; // Account for negative top position
                            }

                            // Get body padding to add to bubble dimensions
                            var bodyStyle = window.getComputedStyle(greetingFrameDoc.body);
                            // var paddingTop = parseInt(bodyStyle.paddingTop) || 8;
                            var paddingTop = 0;
                            var paddingBottom = parseInt(bodyStyle.paddingBottom) || 0;
                            var paddingLeft = parseInt(bodyStyle.paddingLeft) || 8;
                            var paddingRight = parseInt(bodyStyle.paddingRight) || 8;

                            // Calculate total dimensions: bubble size + body padding + shadow padding
                            // Box-shadow is 0 0 10px 2px, so shadow extends ~12px on all sides
                            var shadowPadding = 12; // Extra padding for box-shadow to prevent clipping
                            var totalHeight = bubbleHeight + paddingTop + paddingBottom + shadowPadding;
                            var totalWidth = bubbleWidth + paddingLeft + paddingRight + shadowPadding;

                            // Apply max-width constraint - responsive on smaller screens
                            var maxWidthValue = 332; // Default max-width
                            var isSmallScreen = window.innerWidth <= 480;
                            if (isSmallScreen) {
                                // On small screens, use viewport width minus padding (20px total: 10px on each side)
                                maxWidthValue = window.innerWidth - 20;
                            }
                            if (totalWidth > maxWidthValue) {
                                totalWidth = maxWidthValue;
                            }

                            // Ensure minimum width for the bubble (85px from CSS)
                            var minWidthValue = 85;
                            if (totalWidth < minWidthValue + paddingLeft + paddingRight + shadowPadding) {
                                totalWidth = minWidthValue + paddingLeft + paddingRight + shadowPadding;
                            }

                            // Add extra buffer to prevent clipping (accounting for close button)
                            totalHeight += 4;

                            // Set iframe dimensions to match actual content size (not forced full width)
                            greetingIFrame.style.height = totalHeight + 'px';
                            greetingIFrame.style.width = totalWidth + 'px';
                        }, 200); // Increased timeout to ensure content and CSS are fully rendered
                    } catch (e) {
                        console.error('Error setting up dynamic greeting bubble:', e);
                    }
                };

                // Handle iframe load errors
                greetingIFrame.onerror = function () {
                    console.error('Error loading dynamic greeting iframe');
                };

                // Insert greeting iframe before button frame in the DOM
                var targetElementSelector = egainDockAi.scriptParameters && egainDockAi.scriptParameters.target;
                var targetDom = targetElementSelector && document.querySelector(targetElementSelector) ? document.querySelector(targetElementSelector) : document.body;

                // Insert before button frame if it exists, otherwise append
                if (buttonFrame && buttonFrame.parentNode) {
                    buttonFrame.parentNode.insertBefore(greetingIFrame, buttonFrame);
                } else {
                    targetDom.appendChild(greetingIFrame);
                }
            };

            // Start the retry logic
            tryCreateGreetingFrame();
        }

        // Store the function globally so it can be called from anywhere
        egainDockAi.createDynamicGreetingBubbleFrame = createDynamicGreetingBubbleFrame;

        var storageUtil = new StorageUtil();
        var domainRegex = /^((?:https?:\/\/)?(?:www\.)?([^\/]+))/i;
        var egainDockChatDomain;
        var ENTRY_POINT_PARAM = "entryPointId";
        var LOCALE_PARAM = "locale";
        var POST_ATTRIBUTES_PARAM = "postChatAttributes";
        var DEBUG_PARAM = "debug";
        var INTEGRATION_TYPE_PARAM = "integrationType";

        var MultiSubDomainSupport = {
            "StorageType": "cookie",
            "IsRequired": false,
            "CookieParentDomain": null,
            "CookiePath": "/",
            "IsCookieSecured": true,
            "IsCookieCompressionRequired": true,
            "setInStorage": {},
            /*
             * This method save the key, value and storage type in an object
             * so that the key-value pairs can be moved from the storage to cookie if sub-domain support is required
             * @param {type} key
             * @param {type} value
             * @param {type} storage
             * @returns {undefined}
             */
            "settingInStorage": function (key, value, storage) {
                if (key && "string" === typeof key
                    && storage && "string" === typeof storage) {
                    this.setInStorage[storage] = this.setInStorage[storage] || {};
                    this.setInStorage[storage][key] = value;
                }
            },
            "removingFromStorage": function (key, storage) {
                if (key && "string" === typeof key
                    && storage && "string" === typeof storage
                    && this.setInStorage[storage]) {
                    delete this.setInStorage[storage][key];
                }
            },
            "resetSetInStorage": function () {
                this.setInStorage = {};
            },
            "moveStorageToCookie": function () {
                if (true === MultiSubDomainSupport.isRequiredForCookie()) {
                    var thisSetInStorage = this.setInStorage;
                    Object.keys(thisSetInStorage).forEach(function (storage) {
                        if (storage && window[storage]) {
                            var keyValuePairs = thisSetInStorage[storage];
                            if (keyValuePairs) {
                                Object.keys(keyValuePairs).forEach(function (key) {
                                    //set it again, but this time it will be set to cookie
                                    storageUtil.setValue(key, keyValuePairs[key], storage);
                                    /*
                                     * explicitly delete it from the storage
                                     * since storageUtil.deleteValue won't work (will try to delete it from cookie)
                                     */
                                    if ("function" === typeof window[storage].removeItem) {
                                        window[storage].removeItem(key);
                                    }
                                });
                            }
                        }
                    });
                }
            },
            /*
             * This function set the sub domain related configurations
             * @param {type} Config object as key-value pairs
             * @returns {undefined}
             */
            "setConfig": function (config) {
                /*
                 * Read the values from the config parameter
                 * ONLY IF the sub domain support is required
                 * AND the parent domain is set
                 * ELSE use the default values and fallback to web storage
                 */
                if (config
                    && config.IsRequired && "boolean" === typeof config.IsRequired
                    && config.CookieParentDomain && "string" === typeof config.CookieParentDomain) {
                    this.IsRequired = config.IsRequired;
                    this.CookieParentDomain = config.CookieParentDomain;
                    this.CookiePath = (config.CookiePath && "string" === typeof config.CookiePath)
                        ? config.CookiePath : this.CookiePath;
                    this.IsCookieSecured = ("boolean" === typeof config.IsCookieSecured)
                        ? config.IsCookieSecured : this.IsCookieSecured;
                    this.IsCookieCompressionRequired = ("boolean" === typeof config.IsCookieCompressionRequired)
                        ? config.IsCookieCompressionRequired : this.IsCookieCompressionRequired;
                }
            },
            /*
             * This function get the sub domain related configurations
             * @returns {Object} Config object as key-value pairs
             */
            "getConfig": function () {
                var config = {};
                config.IsRequired = this.IsRequired;
                config.CookieParentDomain = this.CookieParentDomain;
                config.CookiePath = this.CookiePath;
                config.IsCookieSecured = this.IsCookieSecured;
                config.IsCookieCompressionRequired = this.IsCookieCompressionRequired;
                return config;
            },
            /*
             * This method saves the sub domain related config on the client cache
             * @returns {undefined}
             */
            "saveConfig": function () {
                if ((true === MultiSubDomainSupport.isRequiredForCookie())) {
                    storageUtil.setValue("egSubDomainSupportConfig", JSON.stringify(this.getConfig()), "cookie");
                }
            },
            /*
             * This method reads the sub domain related config from the client cache
             * @returns {Object} Config object as key-value pairs OR null if not set
             */
            "readConfig": function () {
                var config = storageUtil.getValue("egSubDomainSupportConfig", "cookie");
                if (config) {
                    config = JSON.parse(config);
                }
                return config;
            },
            /*
             * This function set the sub domain related configurations
             * @param {type} config MultiSubDomainSupport configuration object received from the chat template
             * @returns {undefined}
             */
            "setConfigReceivedFromChat": function (config) {
                //override config with admin script config if available
                var adminConfig;
                if (!egainDockAi.multiSubDomainSupport) {
                    adminConfig = storageUtil.getValue("MultiSubDomainSupportConfig", "sessionStorage") ? JSON.parse(storageUtil.getValue("MultiSubDomainSupportConfig", "sessionStorage")) : "";
                } else {
                    adminConfig = egainDockAi.multiSubDomainSupport;
                    storageUtil.setValue("MultiSubDomainSupportConfig", JSON.stringify(adminConfig), "sessionStorage");
                }
                config = adminConfig || config;
                //check, set and move the variables if required
                this.setAndMoveVariables(config);
                //Save the config
                this.saveConfig();
            },
            "setAndMoveVariables": function (config) {
                var isMoveRequired = (config && false === this.IsRequired && true === config.IsRequired);
                //Set the config
                this.setConfig(config);
                if (true === isMoveRequired) {
                    //move the variables
                    this.moveStorageToCookie();
                } else {
                    //reset the object
                    this.resetSetInStorage();
                }
            },
            /*
             * This method reads the sub domain related config from the client cache and set it
             * @returns {undefined}
             */
            "readAndSetConfig": function () {
                this.setConfig(this.readConfig());
            },
            "isRequiredForCookie": function () {
                return (true === this.IsRequired && "cookie" === this.StorageType);
            }
        };
        /*
         * Immediately read and load the saved sub domain config
         */
        MultiSubDomainSupport.readAndSetConfig();

        var _isPopoutOpen = function () {
            return storageUtil.getValue("egPopoutWindow", "sessionStorage") === "true";
        };
        var _isChatInProgress = function () {
            return storageUtil.getValue("egChatInProgress") === "true";
        };
        var _isChatInProgressInSession = function () {
            return storageUtil.getValue("egChatInProgress", "sessionStorage") === "true";
        };
        var _getChatIframe = function () {
            return document.getElementById("egain-chat-wrapper");
        };
        var _getChatSessionId = function () {
            return storageUtil.getValue("egSessionId");
        };

        var _getTemplateName = function () {
            return egainDockAi.Template ? egainDockAi.Template.toLowerCase() : (egainDockAi.scriptParameters.templateName || 'mirage');
        };

        var _isStorageSupported = function () {
            var test = "eg-chat-test";
            try {
                localStorage.setItem(test, test);
                localStorage.removeItem(test);
                return true;
            } catch (e) {
                console.log("Localstorage is not supported");
                return false;
            }
        };

        var _isCookieSupported = function () {
            if (navigator.cookieEnabled) {
                return true;
            } else {
                console.log("Cookies are disabled");
                return false;
            }
        };


        var _validateApplicationState = function () {
            return _isStorageSupported() && _isCookieSupported();
        };

        var _setParamsForExistingChat = function () {
            var egainChatInitiateData = storageUtil.getValue("egChatInitiateData");

            egainChatInitiateData = egainChatInitiateData ? JSON.parse(egainChatInitiateData) : null;
            /* VA data */
            var egainVAInitiateData = storageUtil.getValue("egVAInitiateData", "sessionStorage");

            if (egainChatInitiateData !== null) {
                egainDockAi.serverURL = egainChatInitiateData.serverURL;
                /*eGain Chat Entry Point*/
                egainDockAi.EntryPointId = egainChatInitiateData.EntryPointId;
                /*eGain Chat Locale*/
                egainDockAi.Locale = egainChatInitiateData.Locale ? egainChatInitiateData.Locale : 'en-US';
                /*eGain template name*/
                egainDockAi.Template = egainChatInitiateData.Template ? egainChatInitiateData.Template : 'mirage';
                /*Set to true to enable posting attributes to templates*/
                egainDockAi.PostChatAttributes = egainChatInitiateData.PostChatAttributes ? egainChatInitiateData.PostChatAttributes : false;
                /*Set to true to enable Strophe debugging*/
                egainDockAi.Debug = egainChatInitiateData.debug ? egainChatInitiateData.debug : false;
                /*eGain AV Chat Params*/
                /*eGain integration type*/
                if (egainChatInitiateData.IntegrationType) {
                    egainDockAi.IntegrationType = egainChatInitiateData.IntegrationType;
                }
                egainDockAi.VChatParams = egainChatInitiateData.VChatParams;
            }
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            egainVAInitiateData !== null && (egainVAInitiateData = JSON.parse(egainVAInitiateData));
            if (egainVAInitiateData && egainVAInitiateData.VAName) {
                egainDockAi.VAEnabled = true;
                egainDockAi.VATenantToken = egainVAInitiateData.TenantToken ? egainVAInitiateData.TenantToken : "";
                egainDockAi.VAName = egainVAInitiateData.VAName ? egainVAInitiateData.VAName : "";
                egainDockAi.eGainVAApiPath = egainVAInitiateData.eGainVAApiPath ? egainVAInitiateData.eGainVAApiPath : "";
                egainDockAi.VALaunchImagePath = egainVAInitiateData.VALaunchImagePath ? egainVAInitiateData.VALaunchImagePath : "";
                egainDockAi.ShowPreChatOnEscalation = typeof egainVAInitiateData.ShowPreChatOnEscalation !== 'undefined' ? egainVAInitiateData.ShowPreChatOnEscalation : "";
                egainDockAi.VASessionId = (vaSessionId !== null) ? vaSessionId : egainVAInitiateData.VASessionId;
            }
        };

        var _isStorageSupported = function () {
            var test = "eg-chat-test";
            try {
                localStorage.setItem(test, test);
                localStorage.removeItem(test);
                return true;
            } catch (e) {
                console.log('Storage not supported.');
                return false;
            }
        };

        var _isCookieSupported = function () {
            try {
                document.cookie = 'cookietest=1';
                var cookiesEnabled = document.cookie.indexOf('cookietest=') !== -1;
                document.cookie = 'cookietest=1; expires=Thu, 01-Jan-1970 00:00:01 GMT';
                return cookiesEnabled;
            } catch (e) {
                console.log('Cookie not supported.');
                return false;
            }
        };

        var _validateStorage = function () {
            if (!_isStorageSupported() || !_isCookieSupported()) {
                return false;
            } else {
                return true;
            }
        };

        var _resetExistingParams = function () {
            egainDockAi.serverURL = existingEgainDockParams.serverURL;
            /*eGain Chat Entry Point*/
            egainDockAi.EntryPointId = existingEgainDockParams.EntryPointId;
            /*eGain Chat Locale*/
            egainDockAi.Locale = existingEgainDockParams.Locale ? existingEgainDockParams.Locale : 'en-US';
            /*eGain template name*/
            egainDockAi.Template = existingEgainDockParams.Template ? existingEgainDockParams.Template : 'mirage';
            /*Set to true to enable posting attributes to templates*/
            egainDockAi.PostChatAttributes = existingEgainDockParams.PostChatAttributes ? existingEgainDockParams.PostChatAttributes : false;
            /*Set to true to enable Strophe debugging*/
            egainDockAi.Debug = existingEgainDockParams.debug ? existingEgainDockParams.debug : false;
            /*eGain AV Chat Params*/
            /*eGain integration type*/
            if (existingEgainDockParams.IntegrationType) {
                egainDockAi.IntegrationType = existingEgainDockParams.IntegrationType;
            }
            egainDockAi.VChatParams = existingEgainDockParams.VChatParams;
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            egainDockAi.VAEnabled = existingEgainDockParams.VAEnabled;
            egainDockAi.VATenantToken = existingEgainDockParams.VATenantToken || "";
            egainDockAi.VAName = existingEgainDockParams.VAName ? existingEgainDockParams.VAName : "";
            egainDockAi.eGainVAApiPath = existingEgainDockParams.eGainVAApiPath ? existingEgainDockParams.eGainVAApiPath : "";
            egainDockAi.VALaunchImagePath = existingEgainDockParams.VALaunchImagePath ? existingEgainDockParams.VALaunchImagePath : "";
            egainDockAi.ShowPreChatOnEscalation = typeof existingEgainDockParams.ShowPreChatOnEscalation !== 'undefined' ? existingEgainDockParams.ShowPreChatOnEscalation : "";
            egainDockAi.VASessionId = (vaSessionId !== null) ? vaSessionId : existingEgainDockParams.VASessionId;

            if (existingEgainDockParams && Object.keys(existingEgainDockParams).length) {
                storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockAi.EntryPointId, "Locale": egainDockAi.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockAi.PostChatAttributes, "serverURL": egainDockAi.serverURL, "debug": egainDockAi.Debug, "VChatParams": egainDockAi.VChatParams, "IntegrationType": egainDockAi.IntegrationType }));
            }
        };

        var _getChatUrl = function () {
            removeTrailingSlashFromServerURL();
            /*eGain Chat Entry Point*/
            egainDockAi.EntryPointId = egainDockAi.EntryPointId;
            /*eGain Chat Locale*/
            egainDockAi.Locale = egainDockAi.Locale ? egainDockAi.Locale : 'en-US';
            /*eGain template name*/
            egainDockAi.Template = _getTemplateName();
            /*Set to true to enable posting attributes to templates*/
            egainDockAi.PostChatAttributes = egainDockAi.PostChatAttributes ? egainDockAi.PostChatAttributes : false;
            /*Set to true to enable Strophe debugging*/
            egainDockAi.Debug = egainDockAi.Debug ? egainDockAi.Debug : false;
            /*eGain AV Chat Params*/
            egainDockAi.VChatParams = ("string" === typeof egainDockAi.VChatParams) ? egainDockAi.VChatParams : "";
            egainDockAi.IntegratedEntryPoint = egainDockAi.IntegratedEntryPoint;
            var egSessionId = _getChatSessionId();
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            if (egSessionId !== null || vaSessionId !== null) {
                _setParamsForExistingChat();
            }

            var vaChatEntryPointId = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
            if (vaChatEntryPointId === null || isNaN(vaChatEntryPointId)) {
                vaChatEntryPointId = '';
            }

            var vaChatServerURL = storageUtil.getValue("vaChatServerURL", "sessionStorage");
            if (vaChatServerURL === null) {
                vaChatServerURL = '';
            }

            var vaLastAvatar = storageUtil.getValue("vaLastAvatar", "sessionStorage");
            if (vaLastAvatar === null) {
                vaLastAvatar = '';
            }

            egainDockAi.url = egainDockAi.serverURL + "/templates/chat/" + egainDockAi.Template + "/" + HTML_FILE_NAME + "?entryPointId=" + egainDockAi.EntryPointId;
            egainDockAi.url += "&locale=" + egainDockAi.Locale;
            egainDockAi.url += "&postChatAttributes=" + egainDockAi.PostChatAttributes;
            egainDockAi.url += '&templateName=' + egainDockAi.Template + '&ver=v11';
            egainDockAi.url += egainDockAi.VChatParams;
            if (egainDockAi.PreferredAgentId) {
                egainDockAi.url += '&eglvpreferredagent=' + egainDockAi.PreferredAgentId;
            }
            if (egainDockAi.PreferredAgentName) {
                egainDockAi.url += '&eglvpreferredusername=' + egainDockAi.PreferredAgentName;
            }

            if (egainDockAi.VHDetails && egainDockAi.VHDetails.refererName) {
                egainDockAi.url += '&eglvrefname=' + egainDockAi.VHDetails.refererName;
            }
            if (egainDockAi.VHDetails && egainDockAi.VHDetails.eglvcaseid) {
                egainDockAi.url += '&' + egainDockAi.VHDetails.eglvcaseid;
            }
            if (egainDockAi.VHDetails && egainDockAi.VHDetails.vhtIds) {
                egainDockAi.url += '&' + egainDockAi.VHDetails.vhtIds;
            }

            if (egainDockAi.scriptParameters && egainDockAi.scriptParameters.loglevel) {
                egainDockAi.url += '&logLevel=' + egainDockAi.scriptParameters.loglevel;
            }

            if (egainDockAi.VAEnabled === true) {
                egainDockAi.url += '&VAEnabled=true' + '&vaChatEntryPointId=' + vaChatEntryPointId + '&vaChatServerURL=' + vaChatServerURL + "&VATenantAccId=" + egainDockAi.VATenantToken;
                egainDockAi.url += "&VAName=" + egainDockAi.VAName;
                if (egainDockAi.eGainVAApiPath) {
                    egainDockAi.url += "&eGainVAApiPath=" + encodeURIComponent(egainDockAi.eGainVAApiPath);
                }
                if (egainDockAi.VALaunchImagePath) {
                    egainDockAi.url += "&VALaunchImagePath=" + egainDockAi.VALaunchImagePath;
                }
                if (typeof egainDockAi.ShowPreChatOnEscalation !== 'undefined') {
                    egainDockAi.url += "&ShowPreChatOnEscalation=" + egainDockAi.ShowPreChatOnEscalation;
                }
                egainDockAi.url += "&serverURL=" + egainDockAi.serverURL + "&vaLastAvatar=" + vaLastAvatar.trim();
            }

            if (egainDockAi.Debug) {
                egainDockAi.url += '&debug=true';
            }
            if (egainDockAi.providerId) {
                egainDockAi.url += '&providerId=' + egainDockAi.providerId;
            }

            /* EGS-40432: Adding hostname information to URL which will be used for IIS url rewrite */
            var urlString = window.location.protocol + "//" + window.location.host;
            egainDockAi.url += "&wsname=" + (isValidURL(urlString) ? urlString : "");

            if (egSessionId !== null || vaSessionId !== null) {
                egainDockAi.url += _addChatSessionDataToUrl(egainDockAi.url);
            }
            /*
             * AV chat data
             */
            egainDockAi.url = _deleteAVChatData(egainDockAi.url);
            egainDockAi.url = _deleteKeyValuePairFromURL(egainDockAi.url, "parentLost");
            /*
             * X-egain-session
             */
            egainDockAi.url = _deleteXEgainSessionID(egainDockAi.url);
            egainDockAi.url += _addXEgainSessionID();
            egainDockAi.url += _addAVChatData();
            egainDockAi.url += "&parentLost=" + _parentLostWhileChatInProgressInPopout();
            if (egainDockAi.IntegratedEntryPoint == "true")
                egainDockAi.url += "&subActivity=Chat";
            if (typeof egainDockAi.IsChatLaunched !== 'undefined' && true === egainDockAi.IsChatLaunched) {
                egainDockAi.url += "&chatLaunched=true";
                delete egainDockAi.IsChatLaunched;
            }

            if (egainDockAi.VHDetails && egainDockAi.VHDetails.refererurl && (egainDockAi.url + egainDockAi.VHDetails.refererurl).length <= 2000) {
                egainDockAi.url += '&referer=' + egainDockAi.VHDetails.refererurl;
            }
            if (egainDockAi.IntegrationType) {
                egainDockAi.url += "&" + INTEGRATION_TYPE_PARAM + "=" + egainDockAi.IntegrationType.toLocaleLowerCase('en-US');
            }
            egainDockAi.url = egainDockAi.url + '&useCustomButton=' + egainDockAi.UseCustomButton;
            egainDockAi.url = egainDockAi.url + '&storage=' + _validateStorage();
            return egainDockAi.url;

        };

        var _updateSessionDataInUrl = function (url, message) {
            if (url.indexOf("VAEnabled=true") !== -1) {
                url = _addVASessionDataToUrl(url);
                if (message.Value === "REMOVE_VA_PARAMS") {
                    var vaParamArray = ["vaChatEntryPointId", "vaChatServerURL", "VATenantAccId",
                        "VAName", "eGainVAApiPath", "ShowPreChatOnEscalation", "vaLastAvatar",
                        "VASessionId", "VAActive"];
                    for (var i = 0; i < vaParamArray.length; i++) {
                        url = _deleteKeyValuePairFromURL(url, vaParamArray[i]);
                    }
                    url = _deleteKeyValuePairFromURL(url, "VASessionId");
                    url = _deleteKeyValuePairFromURL(url, "VAActive");
                }
            }
            if (_getChatSessionId() === null) {
                return url;
            } else {
                /* Chat has started but window is not navigated so chat session id and last request id are not present in URL */
                if (url.indexOf("&egSessionId") < 0 && url.indexOf("&egLastRequestId") < 0) {
                    url += _addChatSessionDataToUrl(url, message);
                } else {
                    /* If chat ids are present in URL, we need to update last request ID */
                    var lastRequestIdStr = url.substring(url.indexOf("&egLastRequestId=") + 17, url.indexOf("&", url.indexOf("&egLastRequestId=") + 16));
                    url = url.replace("&egLastRequestId=" + lastRequestIdStr, "&egLastRequestId=" + storageUtil.getValue("EgainLastRequestId"));
                    /*
                     * EGS-38135:
                     * Update the session Id as it may be expired when the launch button was launched
                     */
                    var egSessionId = _getChatSessionId();
                    /* EGS-44262 : egSessionId will not be passed in iframe URL and would be read from localstorage instead */
                    var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
                    if (egSessionId && !egFetchFromStorage) {
                        url = _deleteKeyValuePairFromURL(url, "egSessionId");
                        url += "&egSessionId=" + encodeURIComponent(egSessionId);
                    }
                }
                return url;
            }
        };

        var _deleteKeyValuePairFromURL = function (url, name) {
            if (url && name) {
                var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
                url = url.replace(regex, "");
            }
            return url;
        };

        var _deleteAVChatData = function (url) {
            return _deleteKeyValuePairFromURL(url, "EGAIN_AV_CHAT_STATE_DATA");
        };

        var _addAVChatData = function () {
            var urlParam = "";
            var avChatDataKey = "EGAIN_AV_CHAT_STATE_DATA";
            var avChatData = storageUtil.getValue(avChatDataKey, "localStorage");
            avChatData = encodeURIComponent(avChatData);
            if (avChatData) {
                urlParam += "&" + avChatDataKey + "=" + avChatData;
            }
            return urlParam;
        };

        var _deleteXEgainSessionID = function (url) {
            return _deleteKeyValuePairFromURL(url, "egXEgainSession");
        };

        var _addXEgainSessionID = function () {
            var urlParam = "";
            var XEgainSessionIDKey = "egXEgainSession";
            var XEgainSessionID = storageUtil.getValue(XEgainSessionIDKey, "sessionStorage");
            /* EGS-44262 : egXEgainSession will not be passed in iframe URL and would be read from sessionstorage instead */
            var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
            if (XEgainSessionID && !egFetchFromStorage) {
                urlParam += "&" + XEgainSessionIDKey + "=" + encodeURIComponent(XEgainSessionID);
            }
            return urlParam;
        };

        var _addUpdatePopoutOpenedBy = function (url, value) {
            storageUtil.setValue("egPopoutOpenedBy", value, "sessionStorage");
            return _updateQueryStringParameter(url, "popoutOpenedBy", value);
        };

        var _updateQueryStringParameter = function (url, key, value) {
            var re = new RegExp("([?&])" + key + "=.*?(&|$)", "i");
            var separator = url.indexOf('?') !== -1 ? "&" : "?";
            if (url.match(re)) {
                return url.replace(re, '$1' + key + "=" + value + '$2');
            } else {
                return url + separator + key + "=" + value;
            }
        };
        var _addVASessionDataToUrl = function (url) {
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
            if (vaSessionId) {
                url = _updateQueryStringParameter(url, "VASessionId", vaSessionId);
            }
            var vaActive = storageUtil.getValue("vaActive", "sessionStorage");
            url = _updateQueryStringParameter(url, "VAActive", vaActive);
            var vaEscalated = storageUtil.getValue("vaEscalated", "sessionStorage");
            url = _updateQueryStringParameter(url, "VAEscalated", vaEscalated);
            var vaChatEntryPointId = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
            if (vaChatEntryPointId !== null) {
                url = _updateQueryStringParameter(url, "vaChatEntryPointId", vaChatEntryPointId);
            }
            var vaChatServerURL = storageUtil.getValue("vaChatServerURL", "sessionStorage");
            if (vaChatServerURL !== null) {
                url = _updateQueryStringParameter(url, "vaChatServerURL", vaChatServerURL);
            }
            var vaLastAvatar = storageUtil.getValue("vaLastAvatar", "sessionStorage");
            if (vaLastAvatar !== null) {
                url = _updateQueryStringParameter(url, "vaLastAvatar", vaLastAvatar);
            }
            return url;
        };
        var _addChatSessionDataToUrl = function (chaturl, message) {
            var url = "";
            var egLastRequestId = storageUtil.getValue("EgainLastRequestId");
            if (egLastRequestId) {
                url += "&egLastRequestId=" + egLastRequestId;
            }
            var egSessionId = _getChatSessionId();
            /* EGS-44262 : egSessionId will not be passed in iframe URL and would be read from localstorage instead */
            var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
            if (egSessionId && !egFetchFromStorage) {
                url += "&egSessionId=" + encodeURIComponent(egSessionId);
            }
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            if (egChatWindowState) {
                url += "&egChatWindowState=" + egChatWindowState;
            }
            var egBadgeCount = storageUtil.getValue("egBadgeCount");
            if (egBadgeCount) {
                url += "&egBadgeCount=" + egBadgeCount;
            }
            var egOffRecordBtnState = storageUtil.getValue("egOffRecordBtnState");
            if (egOffRecordBtnState) {
                url += "&egOffRecordBtnState=" + egOffRecordBtnState;
            }

            var isChatAttachmentEnabled = storageUtil.getValue("isChatAttachmentEnabled");
            if (isChatAttachmentEnabled) {
                url += "&isChatAttachmentEnabled=" + isChatAttachmentEnabled;
            }

            var egAgentMsg = storageUtil.getValue("egAgentMsg");
            if (egAgentMsg) {
                url += "&egAgentMsg=" + egAgentMsg;
            }
            var egSystemMsg = storageUtil.getValue("egSystemMsg");
            if (egSystemMsg) {
                url += "&egSystemMsg=" + egSystemMsg;
            }

            var egAwaitingEvtDone = storageUtil.getValue("egAwaitingEvtDone", "sessionStorage");
            if (egAwaitingEvtDone) {
                url += "&egAwaitingEvtDone=" + egAwaitingEvtDone;
            }
            var egVAVideoChatReduceURLSize = storageUtil.getValue("egVAVideoChatReduceURLSize", "sessionStorage") === "true";
            if (!egVAVideoChatReduceURLSize || (egVAVideoChatReduceURLSize && ((message && message.Value !== "REMOVE_VA_PARAMS") || !message))) {
                var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
                if (vaSessionId) {
                    url += "&VASessionId=" + vaSessionId;
                }
                var vaActive = storageUtil.getValue("vaActive", "sessionStorage");
                url += "&VAActive=" + vaActive;

                var vaEscalated = storageUtil.getValue("vaEscalated", "sessionStorage");
                url += "&VAEscalated=" + vaEscalated;
            }

            return url;

        };

        var _getIframeClass = function () {
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            if ("true" === egChatWindowState) {
                return minimizedChatClass;
            } else {
                if (true === egainDockAi.UseCustomButton) {
                    var chatWindowClass = egainDockAi.maximizeWindowPosition
                        ? maximizedClass + " eg-maximized-" + egainDockAi.maximizeWindowPosition
                        : maximizedClass + " eg-maximized-right-bottom";
                    return chatWindowClass;
                } else {
                    return "";
                }
            }
        };

        var _getFloatingLaunchButton = function (applicationPreferences) {
            return new Promise(function (resolve, reject) {
                var button = document.createElement('button');
                var defaultLauncherIconUrl = applicationPreferences && applicationPreferences.defaultLauncherIcon;
                var brandDetails = egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.brandDetails;
                if (brandDetails && brandDetails.usermessagecolor) {
                    button.style.setProperty("--brand-color", brandDetails.usermessagecolor);
                    button.style.setProperty("--brand-dynamic-greeting-fg-color", egainDockAi.aiAgentDetails.brandDetails.dynamicGreetingForegroundColor);
                }
                var launcherIconUrl = brandDetails && brandDetails.launchericon;
                launcherIconUrl = launcherIconUrl || defaultLauncherIconUrl;
                fetch(launcherIconUrl)
                    .then(function (response) {
                        return response.text();
                    })
                    .then(function (data) {
                        if (data.indexOf('<svg') === 0) {
                            button.innerHTML = data;
                            var svg = button.querySelector('svg');
                            if (svg) {
                                svg.setAttribute('aria-hidden', 'true');
                            }
                        } else {
                            var img = document.createElement('img');
                            img.src = launcherIconUrl;
                            img.setAttribute('aria-hidden', 'true');
                            button.appendChild(img);
                        }
                        // Delay the resolution of the promise to ensure the button is fully rendered
                        setTimeout(function () {
                            return resolve(button);
                        }, 100);
                    })
                    .catch(function (error) {
                        console.error('Error fetching launcher icon:', error);
                        var img = document.createElement('img');
                        img.src = launcherIconUrl;
                        img.setAttribute('aria-hidden', 'true');
                        button.appendChild(img);
                    });

                button.id = 'egain-chat-floating-launch-button';
                egainDockAi.translations = applicationPreferences.translations;
                button.setAttribute('aria-label', egainDockAi.translations.EG_LAUNCH_CHAT);
                brandDetails && button.classList.add(brandDetails.position);
                button.style.border = '0';
                button.style.background = 'transparent';
                button.addEventListener('click', function () {
                    if (egainDockAi.scriptParameters.preview !== "true") {
                        // Set flag to prevent animation from showing
                        egainDockAi.chatLaunching = true;

                        // Close dynamic greeting frame when launch button is clicked
                        var greetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                        if (greetingFrame) {
                            greetingFrame.remove();
                        }

                        var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');
                        if (buttonFrame) {
                            // Find and remove the dynamic greeting bubble instantly
                            var frameDoc = buttonFrame.contentDocument || buttonFrame.contentWindow.document;
                            var bubbleElement = frameDoc && frameDoc.querySelector('.egain-dynamic-greeting-bubble');
                            if (bubbleElement) {
                                bubbleElement.remove();
                            }
                        }
                        var dynamicButton = buttonFrame.contentDocument && buttonFrame.contentDocument.getElementById('egain-dynamic-greeting-button-inner');

                        var textSpan = dynamicButton && dynamicButton.querySelector('span');
                        if (textSpan) {
                            textSpan.style.display = 'none';
                        }

                        setTimeout(function () {
                            button.classList.remove('expanded');
                            button.classList.remove('collapsing');

                            if (dynamicButton && dynamicButton.parentNode) {
                                dynamicButton.parentNode.removeChild(dynamicButton);
                            }
                        }, 675); // 0.8s transition duration make collapse faster

                        egainDockAi.sendCustomMessage({
                            "key": "maximize_toggle",
                            "caller": "DOCKED_CHAT_LAUNCH"
                        });
                    }
                });
            });
        };

        var _createChatButton = function (applicationPreferences) {
            var btnIFrame = document.createElement('iframe');
            btnIFrame.id = "egain-chat-floating-launch-button-frame";
            egainDockAi.translations = applicationPreferences.translations;
            // Empty title avoids "Chat launch frame, group" announcement
            btnIFrame.setAttribute('role', 'none'); // Compliant: semantics overridden so accessible name not required; suppresses frame announcements
            btnIFrame.style.border = '0';
            btnIFrame.style.background = 'transparent';

            var position = egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.brandDetails && egainDockAi.aiAgentDetails.brandDetails.position;

            egainDockAi.aiAgentDetails.brandDetails.dynamicGreetingForegroundColor = applicationPreferences.dynamicGreetingForegroundColor;
            var positionCssClass = "right-bottom";
            switch (position) {
                case "left-bottom": positionCssClass = "left-bottom"; break;
                default: positionCssClass = "right-bottom"; break;
            }
            btnIFrame.classList.add(positionCssClass);
            btnIFrame.onload = function () {
                var btnIFrameDoc = btnIFrame.contentDocument || btnIFrame.contentWindow.document;
                var templateName = _getTemplateName().toLowerCase();
                var cssLink = egainDockAi.serverURL + "/templates/chat/" + templateName + "/css/iframe-style.css";

                var link = btnIFrameDoc.createElement('link');
                link.rel = 'stylesheet';
                link.type = 'text/css';
                link.href = cssLink;
                btnIFrameDoc.head.appendChild(link);

                btnIFrameDoc.body.classList.add("egain-chat-launch-button-frame-body");
                var position = egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.brandDetails && egainDockAi.aiAgentDetails.brandDetails.position;
                var bodyPositionClass = position === "left-bottom" ? "left-bottom" : "right-bottom";
                btnIFrameDoc.body.classList.add(bodyPositionClass);
                _getFloatingLaunchButton(applicationPreferences).then(function (button) {
                    btnIFrameDoc.body.appendChild(button);
                });
            };
            var targetDom = _getTargetDom();
            targetDom.querySelector("#egain-chat-floating-launch-button-frame") && targetDom.querySelector("#egain-chat-floating-launch-button-frame").remove();
            targetDom.appendChild(btnIFrame);
        }

        var _getTargetDom = function () {
            var targetElementSelector = egainDockAi.scriptParameters && egainDockAi.scriptParameters.target;
            return targetElementSelector && document.querySelector(targetElementSelector) ? document.querySelector(targetElementSelector) : document.body;
        }

        var _createIframe = function (url) {
            var chatIframe = _getChatIframe();
            if (chatIframe === null) {
                egainDockAi.iframe = document.createElement('iframe');
                egainDockAi.iframe.id = 'egain-chat-iframe';
                egainDockAi.iframe.style.border = '0';
                egainDockAi.iframe.style.background = 'transparent';
                //Default title is needed for backward compatibility.
                egainDockAi.iframe.title = "Chat";
                egainDockAi.iframe.setAttribute('tabindex', '-1'); // Exclude from tab order to avoid "Entering Chat frame" accessibility overlay
                egainDockAi.iframe.setAttribute('aria-hidden', 'true'); // Hide from screen readers when chat is not open
                /* Create Wrapper for egainDockChatIframe */
                egainDockAi.iframeWrapper = document.createElement('div');
                egainDockAi.iframeWrapper.id = 'egain-chat-wrapper';

                var className = _getIframeClass();
                egainDockAi.iframeWrapper.setAttribute('class', className);
                egainDockAi.iframeWrapper.style.position = "fixed";
                if (maximizedClass === className) {
                    addStylesForMaximized();
                }

                egainDockAi.iframeWrapper.appendChild(egainDockAi.iframe);

                var targetDom = _getTargetDom();
                targetDom.appendChild(egainDockAi.iframeWrapper);

                if (2000 < url.length) {
                    console.error("The URL length is more than 2000 characters. The browser may throw 404 error for URL greater than 2083.");
                }

                /*
                 * The source of the iFrame should be added after the iFrame element is appended to the document
                 * Else it will create an issue in the IE browser.
                 */
                egainDockAi.iframe.src = url;

                /*
                 * Following fix (mouseover and mouseout eventListeners) instead of :hover state was done
                 * since :hover states do not work on IE/Edge browser for iFrames
                 * The hover class should be applied immediately and hence there should be no timeout
                 */
                var chatWrapper = document.getElementById("egain-chat-wrapper"), isPointerInsideWrapper = false, launchBtnTimeout = null;
                chatWrapper.addEventListener('mouseover', function () {
                    isPointerInsideWrapper = true;
                    document.getElementById("egain-chat-wrapper").classList.add(hoverClass);
                });

                /*
                 * The timeout set (1000 ms) should be more than the total of duration and delay used in launch and maximise buttons
                 * at present it is set to .5s
                 */
                chatWrapper.addEventListener('mouseout', function () {
                    isPointerInsideWrapper = false;
                    launchBtnTimeout = setTimeout(function () {
                        if (!isPointerInsideWrapper) {
                            document.getElementById("egain-chat-wrapper").classList.remove(hoverClass);
                        }
                    }, 1000);
                });
            }
        };

        var _loadIframeForChat = function () {
            var chatIframe = _getChatIframe();
            if (chatIframe === null) {
                /* EGS-39950: Enable tracker calls for Onetag on click of custom button  */
                if (typeof egainDockAi.IsChatLaunched !== 'undefined' && true === egainDockAi.IsChatLaunched) {
                    _enableTrackerCalls();
                }

                egainDockAi.url = _getChatUrl() + "&docked=true";
                _addIframeCSS();
                _addEventListeners();
                egainDockChatDomain = _getDomain(egainDockAi.serverURL);
                _createIframe(egainDockAi.url);
            }
        };

        var _addIframeCSS = function () {
            var isCSSAdded = false;
            try {
                /* Check if CSS is already added */
                var templateName = _getTemplateName();
                templateName = templateName ? templateName.toLowerCase() : templateName;
                var cssLink = egainDockAi.serverURL + "/templates/chat/" + templateName + "/css/iframe-style.css";
                var ss = document.styleSheets;
                for (var i = 0; i < ss.length; i++) {
                    if (ss[i].href === cssLink)
                        return;
                }
                var headRef = document.getElementsByTagName("head")[0];
                el = document.createElement('link');
                el.type = "text/css";
                el.rel = "stylesheet";
                el.href = cssLink;
                headRef.appendChild(el);
                isCSSAdded = true;
                if (isCSSAdded) {
                }
            } catch (e) {

            }
        };

        var _getDomain = function (serverURL) {
            var domainResult = domainRegex.exec(serverURL);
            return (domainResult !== null) ? domainResult[0] : window.location.origin;
        };

        var _getRootFromBannerUrl = function (url) {
            var root = "";
            try {
                if (typeof url === 'undefined')
                    root = "";
                else {
                    var startIndex = url.indexOf(':');
                    if (startIndex < 0)
                        startIndex = 0;

                    var endIndex = url.indexOf('/', startIndex + 3);

                    /* getting context path*/
                    root = url.substring(0, url.indexOf("/", endIndex + 1));

                }
            } catch (e) {
                console.log("Error in getting root path");
            }
            return root;
        };

        var _getTemplateNameFromBannerUrl = function (url) {
            var templateName = "";
            try {
                if (typeof url === 'undefined') {
                    templateName = "";
                } else {
                    if (url.indexOf(HTML_FILE_NAME) > 0) {
                        var templateUrl = url.substring(0, url.indexOf("/" + HTML_FILE_NAME));
                        templateName = templateUrl.substring(templateUrl.lastIndexOf('/') + 1);
                    }
                }
            } catch (e) {
                console.log("Error in getting Template name");
            }
            return templateName.toLowerCase();
        };

        var _getParameterFromURL = function (url, paramname) {
            paramname = paramname.replace(/[\[]/, '\\\[').replace(/[\]]/, '\\\]');
            var results = new RegExp('[\\?&]' + paramname + '=([^&#]*)')
                .exec(url);
            return results ? results[1] : null;
        };

        var _mapStorageType = function (storage) {
            var mappedStorage = "localStorage";
            switch (storage) {
                case "session":
                    {
                        mappedStorage = "sessionStorage";
                        break;
                    }
                case "cookie":
                    {
                        mappedStorage = "cookie";
                        break;
                    }
            }
            return mappedStorage;
        };

        var _setDataInBrowserStorage = function (data) {
            /* If multiple data need to be set, they should be sent as key,value pair */
            var mappedStorage = _mapStorageType(data.StorageType);
            if (typeof data.Value === 'object') {
                storageUtil.setValues(data.Value, mappedStorage, data.IsConfidential);
            } else {
                /* For single data */
                var tempData = (typeof data.Value !== 'string') ? JSON.stringify(data.Value) : data.Value;
                storageUtil.setValue(data.Key, tempData, mappedStorage, data.IsConfidential);
            }
        };

        var _removeDataFromBrowserStorage = function (data) {
            /* If multiple data need to be removed, they should be sent as array */
            var mappedStorage = _mapStorageType(data.StorageType);
            if (Array.isArray(data.Key)) {
                storageUtil.deleteValues(data.Key, mappedStorage, data.IsConfidential);
            } else {
                /* For single data */
                storageUtil.deleteValue(data.Key, mappedStorage, data.IsConfidential);
            }
        };

        var checkMobile = function () {
            var check = false;
            (function (a) {
                if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0, 4)))
                    check = true;
            })(navigator.userAgent || navigator.vendor || window.opera);
            return check;
        };

        /* EGS-39950: Enable tracker calls for Onetag */
        var _enableTrackerCalls = function () {
            var EG_CALL_Q = window.EG_CALL_Q || [];
            EG_CALL_Q.push(["enableTracker", true]);
        };

        var popoutWindow;
        var _eventListenerForPopout = function (event) {
            if (event && event.data && "string" === typeof event.data) {
                if (typeof egainDockChatDomain === "undefined") {
                    var egainChatInitiateData = storageUtil.getValue("egChatInitiateData");
                    egainChatInitiateData = JSON.parse(egainChatInitiateData);
                    egainDockAi.serverURL = egainChatInitiateData.serverURL;
                    egainDockChatDomain = _getDomain(egainDockAi.serverURL);
                }
                try {
                    var message = JSON.parse(event.data);
                    storageUtil.deleteValue("egIsChatLaunched", "sessionStorage");
                    if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.Caller.indexOf("EGLV_DOCK") !== -1) {
                        if (!popoutWindow && event.source && message.Key !== 'dockedChatLoaded') {
                            popoutWindow = event.source;
                        }
                        switch (message.Method) {
                            case 'SET':
                                var timer;
                                _setDataInBrowserStorage(message);
                                if (message.Key === "egPopoutWindow" && message.Value === "true") {
                                    clearInterval(timer);
                                    deleteChatIframe();
                                }
                                if ((message.Key === "egPopoutWindow" || message.Key === "egPopoutWindowFeatures") && message.Value === "false") {
                                    var loadDockChatWhenPoppedOutClosed = function () {
                                        popoutWindow = null;
                                        window.removeEventListener("message", _eventListenerForPopout);
                                        if (egainDockAi.isChatInitPage && !egainDockAi.UseCustomButton) {
                                            var chatWrapper = _getChatIframe();
                                            var chatWrapperStyle = chatWrapper ? window.getComputedStyle(chatWrapper) : null;
                                            if ((chatWrapper && chatWrapperStyle && chatWrapperStyle.display === 'none') || !chatWrapper) {
                                                egainDockAi.IsChatLaunched = false;
                                                deleteChatIframe();
                                                _loadIframeForChat();
                                            }
                                        }
                                    };
                                    if (message.relayInfo) {
                                        if (true === message.relayInfo.popoutClosed) {
                                            loadDockChatWhenPoppedOutClosed();
                                        }
                                    } else {
                                        var popoutOpenedBy = storageUtil.getValue("egPopoutOpenedBy", "sessionStorage");
                                        if ("egainiframe" !== popoutOpenedBy || true !== _sendPostMessageToRelayFrame(message)) {
                                            var timer = null;
                                            function _checkIfPopoutOpen() {
                                                if (!popoutWindow || popoutWindow.closed) {
                                                    loadDockChatWhenPoppedOutClosed();
                                                    clearInterval(timer);
                                                }
                                            }
                                            if (isChatRelayIframeEnabled()) {
                                                timer = setInterval(_checkIfPopoutOpen, 500)
                                            }
                                        }
                                    }
                                    if (egainDockAi.UseCustomButton === true) {
                                        popoutWindow = null;
                                    }
                                }
                                if (message.Key === "cbData" && message.Value && message.Value.cbLocale && window.eGain && window.eGain.cobrowse && window.eGain.cobrowse.setLocale) {
                                    window.eGain.cobrowse.setLocale(message.Value.cbLocale);
                                    if (MultiSubDomainSupport.IsRequired) {
                                        sessionStorage.setItem("cbAutoSessionId", message.Value.cbAutoSessionId);
                                        sessionStorage.setItem("cbAutostart", message.Value.cbAutostart);
                                        sessionStorage.setItem("egActId", message.Value.egActId);
                                        sessionStorage.setItem("cbLocale", message.Value.cbLocale);
                                    }
                                }
                                if (message.Key === "egPopoutWindowTimestamp") {
                                    if (!storageUtil.getValue("egPopoutWindow", "sessionStorage")) {
                                        storageUtil.setValue("egPopoutWindow", "true", "sessionStorage");
                                    }
                                }
                                break;
                            case 'GET':
                                var response = {};
                                if (message.Key === "EgainChatParameter") {
                                    response = {
                                        value: egainDockAi.CustomerContextParameters,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else if (message.Key === "VhtIDs") {
                                    if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                                        var ids = window.EGAINCLOUD.Account.getAllIds();
                                        var vhtIds = { aId: ids.a, sId: ids.s, uId: ids.u };
                                        if (!egainDockAi.VHDetails) {// This is undefined in case of offers
                                            egainDockAi.VHDetails = {};
                                        }
                                        egainDockAi.VHDetails.vhtIds = '&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        response = {
                                            value: vhtIds,
                                            caller: message.Caller,
                                            key: message.Key
                                        };
                                    }
                                } else if (message.Key === "VA_PARAMETERS") {
                                    var vaData = storageUtil.getValue("egVAInitiateData", "sessionStorage");
                                    var vaDataParsed = null;
                                    if (vaData !== null) {
                                        try {
                                            var vaDataParsed = JSON.parse(vaData);
                                            vaDataParsed['VASessionId'] = storageUtil.getValue("vaSessionId", "sessionStorage");
                                            vaDataParsed['vaLastAvatar'] = storageUtil.getValue("vaLastAvatar", "sessionStorage");
                                            vaDataParsed['VAActive'] = storageUtil.getValue("vaActive", "sessionStorage");
                                            vaDataParsed['vaChatEntryPointId'] = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
                                            vaDataParsed['vaChatServerURL'] = storageUtil.getValue("vaChatServerURL", "sessionStorage");
                                            vaDataParsed['VATenantAccId'] = egainDockAi.VATenantToken;
                                            vaDataParsed['eGainVAApiPath'] = egainDockAi.eGainVAApiPath;
                                            vaDataParsed['VAName'] = egainDockAi.VAName;
                                        } catch (exc) {
                                            vaData = null;
                                        }
                                    }
                                    response = {
                                        value: vaDataParsed,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else {
                                    response = {
                                        value: storageUtil.getValue(message.Key, _mapStorageType(message.StorageType), message.IsConfidential),
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                }
                                // EGS-47211: key property is added to response object
                                event.source.postMessage(JSON.stringify(response), event.origin);
                                break;
                            case 'REMOVE':
                                _removeDataFromBrowserStorage(message);
                                break;
                            case 'GET_COOKIE':
                                var cookieVal = storageUtil.getValue(message.Key, 'cookie', message.IsConfidential);
                                response = {
                                    value: cookieVal,
                                    caller: message.Caller
                                };
                                event.source.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'NOTIFY':
                                if ("COBROWSE_REQUEST" === message.Key) {
                                    /* Handler for cobrowse event */
                                    var cbUrl = message.Value;
                                    if (cbUrl && "string" === typeof cbUrl) {
                                        storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                                        storageUtil.setValue("egChatInProgress", "false");
                                        window.location.href = cbUrl;
                                    } else {
                                        window.eGain.cobrowse.startCobrowse();
                                    }
                                } else if ("COBROWSE_END_REQUEST" === message.Key) {
                                    if ("endsession" === message.Value) {
                                        window.eGainCB.validateAndTerminateCobrowse('endsession');
                                    }
                                }
                                break;
                            case "PAGEPUSH":
                                if (message.Key === 'UrlToPush' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "CONTENTLINK":
                                if (message.Key === 'UrlToOpen' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "SUB_DOMAIN_SUPPORT":
                                /*
                                 * Block for handling sub-domain support config
                                 */
                                {
                                    if ("MultiSubDomainSupportConfig" === message.Key && message.Value) {
                                        MultiSubDomainSupport.setConfigReceivedFromChat(JSON.parse(message.Value));
                                    }
                                    break;
                                }
                            default:
                                break;
                        }
                    }
                } catch (e) {
                }
            }
        };

        /*
         * The function will return true if the chat relay frame approach is enabled
         * At present it is only enabled for IE browser
         * @returns {Boolean}
         */
        var isChatRelayIframeEnabled = function () {
            var enabled = false;
            if (navigator) {
                enabled = 0 <= navigator.userAgent.indexOf("Trident") || 0 <= navigator.userAgent.indexOf("Edge");
            }
            return enabled;
        };

        var _sendPostMessageToRelayFrame = function (message) {
            var sent = false;
            var relayFrame = document.getElementById('egain-chat-relay-frame');
            if (message && true === isChatRelayIframeEnabled()
                && relayFrame && relayFrame.contentWindow && relayFrame.contentWindow.postMessage) {
                relayFrame.contentWindow.postMessage(JSON.stringify(message), egainDockChatDomain);
                sent = true;
            }
            return sent;
        };

        var isEdgeChromium = function () {
            var userAgent = navigator.userAgent;
            return (userAgent.indexOf("Edg") > -1) && (userAgent.indexOf("Edge") === -1);
        };
        var popupWindowWidth = isEdgeChromium() ? "550px" : "450px";

        var windowName = "EG_CHAT_POPOUT";
        var windowFeatures = "top=0,left=0,height=650,width=" + popupWindowWidth + ",resizable=yes,scrollbars=yes,toolbar=no";

        //EGS-69422
        if (storageUtil.getValue("egIsChatLaunched", "sessionStorage") === "true") {
            setTimeout(function () {
                storageUtil.deleteValue("egIsChatLaunched", "sessionStorage");
            }, 10000);
        }

        var _convertDockedToPopup = function (message) {
            message = message || {};
            /*
             * If the relayInfo is Truthy then
             * the eGain Iframe has just replied back to the original message sent to open the popup
             * If required we may use the message.relayInfo.popoutOpened property
             */
            if (!message.relayInfo) {
                var chatIframe = document.getElementById('egain-chat-iframe');
                if (chatIframe) {
                    var url = _updateSessionDataInUrl(chatIframe.src, message);
                    /*
                     * EGS-38135:
                     * No need to pass the parent killed to the poppedout window
                     */
                    url = _deleteKeyValuePairFromURL(url, "parentLost");
                    egainDockAi.url += "&parentLost=" + _parentLostWhileChatInProgressInPopout();
                    /*
                     * AV chat data
                     */
                    url = _deleteAVChatData(url);
                    url += _addAVChatData();
                    /*
                     * X-egain-session
                     */
                    url = _deleteXEgainSessionID(url);
                    url += _addXEgainSessionID();

                    url = _deleteKeyValuePairFromURL(url, "chatLaunched");
                    url = _deleteKeyValuePairFromURL(url, "egChatWindowState");

                    url = url.replace("&docked=true", "");
                    url += "&popout=true";
                    removeStylesForMaximized();
                    /*
                     * EGS-39021:
                     * The egChatInProgress flag should be set to false before popping out
                     * it will make it consistent to the navigation/refresh scenario
                     * when the flag is set to false when the page is getting unloaded
                     */
                    storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                    storageUtil.setValue("egChatInProgress", "false");
                    message.relayInfo = {
                        "url": _addUpdatePopoutOpenedBy(url, "egainiframe"),
                        "windowName": windowName,
                        "windowFeatures": windowFeatures
                    };
                    var messageSent = (message.compatible && true === message.compatible.isRelayImplementedInTemplate) ?
                        _sendPostMessageToRelayFrame(message) : false;
                    if (true !== messageSent) {
                        /*
                         * TODO: If the message is not sent to the chat relay frame then parent has to open the child window
                         * Or we may decide to throw an error back to the user that the popout did not work
                         */
                        popoutWindow = window.open(_addUpdatePopoutOpenedBy(url, "customerpage"), windowName, windowFeatures);
                        var egPopoutWindowAttachCloseHandler = storageUtil.getValue("egPopoutWindowAttachCloseHandler", "sessionStorage");
                        if (egainDockAi.UseCustomButton === true) {
                            storageUtil.setValue("egPopoutWindowOpenTimestamp", Date.now(), "sessionStorage");
                        }

                        //EGS-69422
                        storageUtil.setValue("egIsChatLaunched", "true", "sessionStorage");

                        //EGS-52831
                        if (egPopoutWindowAttachCloseHandler === "true") {
                            setTimeout(function () {
                                popoutCloseHandler(popoutWindow);
                            }, 2000);
                        }
                    }
                    window.addEventListener("message", _eventListenerForPopout);
                    if (popoutWindow) {
                        deleteChatIframe();
                    }
                }
            } else if (true === message.relayInfo.popoutOpened) {
                deleteChatIframe();
            }
        };

        /*
         * EGS-52831
         * 1. For Desktops and MAC PCs: The timestamp updated from template is monitored. If the stored timestamp is older than 2 seconds then
         *    popout window will be considered closed.
         * 2. For mobile devices: This function monitors popout window status. If it is closed then launch button will be loaded.
         *    This approach is implemented for small devices because the approach explained in 1st point will not work on these devices as scripts are 
         *    stopped if window is out of focus for some time.
         */
        var popoutCloseHandler = function (popoutWindow) {
            var timer = null;
            var loadDockChatWhenPoppedOutClosed = function () {
                popoutWindow = null;
                window.removeEventListener("message", _eventListenerForPopout);
                storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                storageUtil.setValue("egPopoutWindow", "false", "sessionStorage");
                if (egainDockAi.isChatInitPage && !egainDockAi.UseCustomButton) {
                    var chatWrapper = _getChatIframe();
                    var chatWrapperStyle = chatWrapper ? window.getComputedStyle(chatWrapper) : null;
                    if ((chatWrapper && chatWrapperStyle && chatWrapperStyle.display === 'none') || !chatWrapper) {
                        egainDockAi.IsChatLaunched = false;
                        deleteChatIframe();
                        _loadIframeForChat();
                    }
                }
            };
            function _checkIfPopoutOpen() {
                isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
                var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                if (!isSmallDevice && egPopoutWindowTimestamp && ((Date.now() - egPopoutWindowTimestamp) >= 2000) && (popoutWindow && popoutWindow.closed)) {
                    loadDockChatWhenPoppedOutClosed();
                    clearInterval(timer);
                } else if (isSmallDevice && popoutWindow && popoutWindow.closed) {
                    loadDockChatWhenPoppedOutClosed();
                    clearInterval(timer);
                }
            }
            timer = setInterval(_checkIfPopoutOpen, 2000)
        };

        if (
            storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage") ||
            storageUtil.getValue("egPopoutWindow", "sessionStorage") === "true" ||
            storageUtil.getValue("egIsChatLaunched", "sessionStorage") === "true"
        ) {
            window.addEventListener("message", _eventListenerForPopout);
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            /*
             * EGS-52831
             * When page is refreshed, the popoutCloseHandler needs to be attached again.
             */
            var egPopoutWindowAttachCloseHandler = storageUtil.getValue("egPopoutWindowAttachCloseHandler", "sessionStorage");
            if (egPopoutWindowAttachCloseHandler === "true") {
                if (isSmallDevice) {
                    var popoutWindow = window.open("", windowName, windowFeatures);
                    popoutCloseHandler(popoutWindow);
                    try {
                        if (popoutWindow && popoutWindow.location && popoutWindow.location.href === "about:blank") {
                            popoutWindow.close();
                        }
                    } catch (ex) {
                        console.log(ex);
                    }
                } else {
                    /* EGS-52831
                     * For IE and Edge, popoutCloseHandler is implemented in chat-relay-frame.js. Hence, we need to  send a message to
                     * relay frame to attach the handler again.
                     */
                    if (isChatRelayIframeEnabled()) {
                        var message = {
                            windowName: windowName,
                            windowFeatures: windowFeatures,
                            Key: "egPopoutWindowFeatures",
                            Method: "SET",
                            Value: "true",
                            Caller: "EGLV_DOCK"
                        };
                        if (!egainDockChatDomain) {
                            egainDockChatDomain = _getDomain(egainDockAi.serverURL);
                        }
                        setTimeout(function () {
                            _sendPostMessageToRelayFrame(message);
                        }, 2000);
                    } else {
                        setTimeout(function () {
                            popoutCloseHandler(popoutWindow);
                        }, 2000);
                    }
                }
            }
        }

        egainDockAi.CustomerContextParameters = egainDockAi.CustomerContextParameters || {};
        /*Method to set customer Parameters*/
        egainDockAi.SetParameter = function (egainAttributeName, attributeValue) {
            egainDockAi.CustomerContextParameters[egainAttributeName] = attributeValue;
        };

        egainDockAi.CustomerAttributes = egainDockAi.CustomerAttributes || {};
        /*Method to set customer Parameters*/
        egainDockAi.SetAttribute = function (attributeName, attributeValue) {
            egainDockAi.CustomerAttributes[attributeName] = attributeValue;
        };


        /*Method to to called when custom chat button is clicked */
        egainDockAi.SetChatLaunched = function () {
            egainDockAi.IsChatLaunched = true;
        };


        var _sendCustomMessage = function (message) {
            var sent = false;
            if (_isChatInProgressInSession() || _isAiAgent()) {
                message.subtype = message.type === "customMessage" && _isAiAgent() ? "Web2AiAgentMessage" : message.subtype;

                var iFrame = document.getElementById("egain-chat-iframe") ? document.getElementById("egain-chat-iframe").contentWindow : '';
                if (!egainDockChatDomain) {
                    egainDockChatDomain = _getDomain(egainDockAi.serverURL);
                }
                if (iFrame && iFrame.postMessage) {
                    iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
                    sent = true;
                }
            }

            return sent;
        };

        var receiveCustomMessageHandlers = [];
        egainDockAi.notifyForCustomMessage = function (customMessage) {
            for (var item = 0; item < receiveCustomMessageHandlers.length; item++) {
                receiveCustomMessageHandlers[item].call(this, customMessage);
            }
        };

        egainDockAi.subscribeToReceiveCustomMessage = function (fn) {
            receiveCustomMessageHandlers.push(fn);
        }

        egainDockAi.unsubscribeToReceiveCustomMessage = function (fn) {
            receiveCustomMessageHandlers = receiveCustomMessageHandlers.filter(
                function (item) {
                    if (item !== fn) {
                        return item;
                    }
                }
            );
        }


        /*
         * The function determines whether docked chat is already launched or not 
         * if already launched then based on chat window state,it takes the action
         * if not launched or closed then it takes necessary steps so that new chat iframe can be created     * 
         * @returns {Boolean} true if the chat was not launched or closed so that new chat iframe can be created
         * else returns false to indicate chat is already launched     * 
         */

        var checkBeforeCreatingNewChatIframe = function () {
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            var chatIframe = _getChatIframe();
            var createNewChatIframe = false;
            var iFrame = document.getElementById("egain-chat-iframe") ? document.getElementById("egain-chat-iframe").contentWindow : '';

            if (chatIframe !== null && (!egChatWindowState)) {
                //launch chat button is not clicked  so we can create new chat safely
                deleteChatIframe();
                createNewChatIframe = true;
            } else if (chatIframe !== null && (egChatWindowState === "true") && iFrame) {
                //chat is not started and in minimized so we need to send message to maximize
                var message = {
                    value: '',
                    caller: 'DOCKED_CHAT_LAUNCH',
                    key: 'maximize'
                };
                iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
            } else if (true === _isPopoutOpen() && popoutWindow) {
                if (popoutWindow.closed) {
                    createNewChatIframe = true;
                    //reset pop out open flag
                    storageUtil.setValue("egPopoutWindow", "false", "sessionStorage");
                } else {
                    window.open('', 'EG_CHAT_POPOUT').focus();
                }
            }
            return createNewChatIframe;
        };
        var createChatWindowIfPopoutClosed = function () {
            var egPopoutWindowOpenTimestamp = storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage");
            var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
            var isRelayFrameEnabled = isChatRelayIframeEnabled();
            var egChatWindowState = storageUtil.getValue("egChatWindowState") === "true";
            if (egChatWindowState === true) {
                createChatWindow();
            } else if (popoutWindow && !popoutWindow.closed) {
                if (!isRelayFrameEnabled || (isRelayFrameEnabled && _isPopoutOpen())) {
                    window.open('', 'EG_CHAT_POPOUT').focus();
                } else if (isRelayFrameEnabled) {
                    createChatWindow();
                }
            } else if (egPopoutWindowOpenTimestamp !== null) {
                var timeDiff = Date.now() - egPopoutWindowOpenTimestamp;
                if (timeDiff > 5000) {
                    storageUtil.deleteValue("egPopoutWindowOpenTimestamp", "sessionStorage");
                    var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                    if (
                        (egPopoutWindowTimestamp && ((Date.now() - egPopoutWindowTimestamp) > 2000))
                    ) {
                        createChatWindow();
                    }
                } else {
                    if (egainDockAi.ShowPopoutInProgressMsg && typeof egainDockAi.ShowPopoutInProgressMsg === 'function') {
                        egainDockAi.ShowPopoutInProgressMsg();
                    } else {
                        console.log("egainDockAi.showPopoutInprogressMsg is undefined");
                    }
                }
            } else {
                var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                if ((Date.now() - egPopoutWindowTimestamp) > 2000) {
                    createChatWindow();
                }
            }
        };
        var createChatWindow = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            egainDockAi.isChatInitPage = true;
            var createNewChatIframe = checkBeforeCreatingNewChatIframe();
            if (!_isPopoutOpen() && (isSmallDevice || !_isChatInProgress()) && !_isChatInProgressInSession() && storageUtil.getValue("egIsChatLaunched", "sessionStorage") === null) {
                if (!egainDockAi.EntryPointId && !egainDockAi.aiAgentDetails) {
                    /* check for VA enabled */
                    if (!egainDockAi.VAName) {
                        console.log();
                        return;
                    }
                }
                egainDockAi.VHDetails = {};
                var refererName = egainDockAi.refererName || "";
                refererName = encodeURIComponent(refererName);
                egainDockAi.VHDetails.refererName = refererName;

                var refererurl = encodeURIComponent(document.location.href);
                var hashIndex = refererurl.lastIndexOf('#');
                if (hashIndex !== -1) {
                    refererurl = refererurl.substring(0, hashIndex);
                }
                egainDockAi.VHDetails.refererurl = refererurl;

                var eglvcaseid = (/eglvcaseid=[0-9]*/gi).exec(window.location.search);
                if (eglvcaseid && eglvcaseid.length && eglvcaseid.length > 0) {
                    egainDockAi.VHDetails.eglvcaseid = eglvcaseid[0];
                }

                var vhtIds = "";
                if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                    var ids = window.EGAINCLOUD.Account.getAllIds();
                    vhtIds = "&aId=" + ids.a + "&sId=" + ids.s + "&uId=" + ids.u;
                    egainDockAi.VHDetails.vhtIds = vhtIds;
                }

                if (!egainDockAi.serverURL) {
                    var src = egainDockAi.getEgainChatUrl();
                    if (src !== "") {
                        egainDockAi.serverURL = src.substring(0, src.indexOf("templates") - 1);
                        //set serverURL in existingEgainDockParams object also from onetag script.
                        existingEgainDockParams.serverURL = egainDockAi.serverURL;
                    }
                }
                if (storageUtil.getValue("egChatInitiateData") === null) {
                    storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockAi.EntryPointId, "Locale": egainDockAi.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockAi.PostChatAttributes, "serverURL": egainDockAi.serverURL, "debug": egainDockAi.Debug, "VChatParams": egainDockAi.VChatParams, "IntegrationType": egainDockAi.IntegrationType }));
                }
                /* VA data */

                if (egainDockAi.VAName) {
                    if (!egainDockAi.VAEnabled) {
                        egainDockAi.VAEnabled = true;
                        //set VAEnabled flag for existingEgainDockParams, as this object is created when VAEnabled is not set in egainDockAi.
                        existingEgainDockParams.VAEnabled = true;
                    }
                    if (!egainDockAi.VATenantToken) {
                        egainDockAi.VATenantToken = window.EG_ACT_ID;
                        //set VATenantToken in existingEgainDockParams object also from onetag script.
                        existingEgainDockParams.VATenantToken = egainDockAi.VATenantToken;
                    }
                    if (!egainDockAi.eGainVAApiPath) {
                        egainDockAi.eGainVAApiPath = "";
                    }
                    if (!egainDockAi.VALaunchImagePath) {
                        egainDockAi.VALaunchImagePath = "";
                    }

                    if (typeof egainDockAi.ShowPreChatOnEscalation === 'undefined') {
                        egainDockAi.ShowPreChatOnEscalation = "";
                    }
                    if (storageUtil.getValue("egVAInitiateData", "sessionStorage") === null) {
                        storageUtil.setValue("egVAInitiateData", JSON.stringify({
                            "VAName": egainDockAi.VAName, "VAEnabled": egainDockAi.VAEnabled, "Template": _getTemplateName(),
                            "TenantToken": egainDockAi.VATenantToken, "eGainVAApiPath": egainDockAi.eGainVAApiPath, "VALaunchImagePath": egainDockAi.VALaunchImagePath, "ShowPreChatOnEscalation": egainDockAi.ShowPreChatOnEscalation, "serverURL": egainDockAi.serverURL, "VASessionId": ""
                        }), "sessionStorage");
                    }
                }
                try {
                    if (egainDockAi.IntegratedEntryPoint == "true")
                        sessionStorage.setItem(storageUtil.getStorageKey("isIntegratedDockedChat"), "true");
                    else
                        sessionStorage.setItem(storageUtil.getStorageKey("isIntegratedDockedChat"), "false");
                } catch (e) {
                    console.log('Storage is not supported.');
                }

                _loadIframeForChat();
            } else if (_parentLostWhileChatInProgressInPopout() && createNewChatIframe) {
                _loadIframeForChat();
            }
        }
        /*
         * EGS-38265:
         * Since the function is being called ONLY from the admin script on the OneTagged page,
         * hence it has been updated to load the chat iFrame when _parentLostWhileChatInProgressInPopout() returns true.
         * @returns {undefined}
         */
        egainDockAi.launchChat = function () {
            if (egainDockAi.UseCustomButton === true) {
                createChatWindowIfPopoutClosed();
            } else {
                createChatWindow();
            }
        };

        egainDockAi.getEgainChatUrl = function () {
            var src = "";
            var addOn = document.getElementById("_egainallowdockchat");
            if (addOn && addOn.src) {
                src = addOn.src;
            }
            if (src === "") {
                var scripts = document.getElementsByTagName('SCRIPT');
                for (var i = 0; i < scripts.length; i++) {
                    if (scripts[i].src.replace(/\\/, "/").indexOf("/egain-chat.") !== -1) {
                        src = scripts[i].src;
                    }
                }

            }
            return src;
        };
        egainDockAi.launchProactiveChat = function (bannerUrl, acceptEventData, isBannerOffer) {
            if (typeof egainDockAi !== 'undefined') {
                egainDockAi.serverURL = _getRootFromBannerUrl(bannerUrl);
                /* Setting attributes of egainDockAi object required for chat */
                egainDockChatDomain = _getDomain(egainDockAi.serverURL);
                /*eGain Chat Entry Point*/
                egainDockAi.EntryPointId = _getParameterFromURL(bannerUrl, ENTRY_POINT_PARAM);
                /*eGain Chat Locale*/
                egainDockAi.Locale = _getParameterFromURL(bannerUrl, LOCALE_PARAM);
                /*eGain template name*/
                egainDockAi.Template = _getTemplateNameFromBannerUrl(bannerUrl);
                /*Set to true to enable posting attributes to templates*/
                egainDockAi.PostChatAttributes = _getParameterFromURL(bannerUrl, POST_ATTRIBUTES_PARAM);
                /*Set to true to enable Strophe debugging*/
                egainDockAi.Debug = _getParameterFromURL(bannerUrl, DEBUG_PARAM);
                /*eGain AV Chat Params*/
                egainDockAi.VChatParams = _getParameterFromURL(bannerUrl, "VChatParams");
                egainDockAi.VChatParams = ("string" === typeof egainDockAi.VChatParams) ? egainDockAi.VChatParams : "";

                egainDockAi.VAName = _getParameterFromURL(bannerUrl, 'VAName');
                if (egainDockAi.VAName) {
                    if (!egainDockAi.VAEnabled) {
                        egainDockAi.VAEnabled = true;
                        //set VAEnabled flag for existingEgainDockParams, as this object is created when VAEnabled is not set in egainDockAi.
                        existingEgainDockParams.VAEnabled = true;
                    }
                    egainDockAi.eGainVAApiPath = _getParameterFromURL(bannerUrl, 'eGainVAApiPath');
                    egainDockAi.VALaunchImagePath = _getParameterFromURL(bannerUrl, 'VALaunchImagePath');
                    egainDockAi.ShowPreChatOnEscalation = _getParameterFromURL(bannerUrl, 'ShowPreChatOnEscalation');
                    egainDockAi.VATenantToken = _getParameterFromURL(bannerUrl, 'VATenantToken');
                    if (!egainDockAi.VATenantToken) {
                        egainDockAi.VATenantToken = window.EG_ACT_ID;
                    }
                    //set VATenantToken in existingEgainDockParams object also from onetag script.
                    existingEgainDockParams.VATenantToken = egainDockAi.VATenantToken;
                    if (!egainDockAi.eGainVAApiPath) {
                        egainDockAi.eGainVAApiPath = "";
                    }
                    if (!egainDockAi.VALaunchImagePath) {
                        egainDockAi.VALaunchImagePath = "";
                    }
                    if (typeof egainDockAi.ShowPreChatOnEscalation === 'undefined') {
                        egainDockAi.ShowPreChatOnEscalation = "";
                    }
                    if (storageUtil.getValue("egVAInitiateData", "sessionStorage") === null) {
                        storageUtil.setValue("egVAInitiateData", JSON.stringify({
                            "VAName": egainDockAi.VAName, "VAEnabled": egainDockAi.VAEnabled, "Template": _getTemplateName(),
                            "TenantToken": egainDockAi.VATenantToken, "eGainVAApiPath": egainDockAi.eGainVAApiPath, "VALaunchImagePath": egainDockAi.VALaunchImagePath, "ShowPreChatOnEscalation": egainDockAi.ShowPreChatOnEscalation, "serverURL": egainDockAi.serverURL, "VASessionId": ""
                        }), "sessionStorage");
                    }
                }
                var chatIframe = _getChatIframe();
                var createNewChatIframe = checkBeforeCreatingNewChatIframe();
                if ((chatIframe === null) || createNewChatIframe) {
                    egainDockAi.url = bannerUrl + "&docked=true";
                    _addIframeCSS();
                    _addEventListeners();

                    var acceptEventDataStr = "";
                    if (acceptEventData) {
                        var eventData = JSON.parse(acceptEventData);
                        acceptEventDataStr += "&reason=" + eventData.reason;
                        acceptEventDataStr += "&actionid=" + eventData.bannerid;
                        bannerIdTemp = eventData.bannerid;
                        acceptEventDataStr += "&ruleId=" + eventData.ruleId;
                        acceptEventDataStr += "&interactionId=" + eventData.interactionId;
                        if (true !== isBannerOffer) {
                            acceptEventDataStr += "&proactiveDockedOffer=" + eventData.proactiveDocked;
                        }

                    }
                    egainDockAi.url += acceptEventDataStr;
                    if (storageUtil.getValue("egChatInitiateData") === null) {
                        storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockAi.EntryPointId, "Locale": egainDockAi.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockAi.PostChatAttributes, "serverURL": egainDockAi.serverURL, "debug": egainDockAi.Debug, "VChatParams": egainDockAi.VChatParams, "IntegrationType": egainDockAi.IntegrationType }));
                    }
                    if (egainDockAi.VAEnabled) {
                        egainDockAi.url = egainDockAi.url + "&VAEnabled=true&VATenantAccId=" + egainDockAi.VATenantToken;
                        _addVASessionDataToUrl(egainDockAi.url);
                    }
                    if (isBannerOffer) {
                        egainDockAi.url += "&chatLaunched=true";
                    }

                    /* EGS-43872: Adding hostname information to URL which will be used for IIS url rewrite */
                    var urlString = window.location.protocol + "//" + window.location.host;
                    egainDockAi.url += "&wsname=" + (isValidURL(urlString) ? urlString : "");
                    egainDockAi.url = egainDockAi.url + '&storage=' + _validateStorage();

                    _createIframe(egainDockAi.url);
                    egainDockAi.isChatClosed = false;
                }
            }
        };

        var isValidURL = function (urlString) {
            try {
                var url = new URL(urlString);
                return true;
            } catch (error) {
                return false;
            }
        };

        var resetVAEnabledFlag = function (useInitValue) {
            var isVAEnabled = storageUtil.getValue("VAEnabled", "sessionStorage");
            if (!useInitValue && isVAEnabled !== null) {
                // If page is refreshed, read value from store and VA might have been disabled after esalation
                egainDockAi.VAEnabled = isVAEnabled === 'true' ? true : false;
            } else {
                // if session is removed then use value from original data
                var vaData = storageUtil.getValue("egVAInitiateData", "sessionStorage");
                if (vaData !== null) {
                    vaData = JSON.parse(vaData);
                    if (vaData.VAEnabled)
                        egainDockAi.VAEnabled = vaData.VAEnabled;
                }
            }
        };
        var _readChatStateAfterLoad = function () {
            var loaded = false;
            var dataAfterLoad = _readChatStateFromStorage();
            if (dataAfterLoad
                && "boolean" === typeof dataAfterLoad.isChatInProgress
                && "boolean" === typeof dataAfterLoad.isPoppedOut
                && "boolean" === typeof dataAfterLoad.isChatIframeExist) {
                egChatStateDataBeforeUnloading.sid = dataAfterLoad.sid;
                egChatStateDataBeforeUnloading.isChatInProgress = dataAfterLoad.isChatInProgress;
                egChatStateDataBeforeUnloading.isPoppedOut = dataAfterLoad.isPoppedOut;
                egChatStateDataBeforeUnloading.isChatIframeExist = dataAfterLoad.isChatIframeExist;
                loaded = true;
            }
            return loaded;
        };
        /*
         * EGS-38265:
         * The function determines whether the chat was popped out for the same chat session Id
         * @returns {Boolean} true if the chat was popped out in the previous window
         * and at present the chat frame doesn't exist
         * and the last and present chat session Ids are same
         */
        var _parentLostWhileChatInProgressInPopout = function () {
            var parentLostWhileChatInProgressInPopout = false;
            if (_readChatStateAfterLoad()) {
                /*
                 * EGS-38265:
                 * Do NOT check any session variables
                 * since the launch chat button has to be shown if the chat was in progress and popped out
                 */
                var currentSid = _getChatSessionId();
                var isSidSame = (egChatStateDataBeforeUnloading.sid && egChatStateDataBeforeUnloading.sid === currentSid);
                var chatFrameExist = (null !== _getChatIframe());
                if (true === egChatStateDataBeforeUnloading.isPoppedOut
                    && false === chatFrameExist
                    && true === isSidSame) {
                    parentLostWhileChatInProgressInPopout = true;
                    // retain the flag so that it can be used later in building the iFrame/popped out URLs
                    egChatStateDataBeforeUnloading.parentLostWhileChatInProgressInPopout = parentLostWhileChatInProgressInPopout;
                }
            }
            return parentLostWhileChatInProgressInPopout;
        };
        var loadDockChat = function () {
            var egSessionId = _getChatSessionId();
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            var egPopoutWindowOpenTimestamp = storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage");
            if ((egSessionId === null && vaSessionId === null) || egainDockAi.scriptParameters.agentid) {
                return;
            } else {
                if (!_isPopoutOpen() && (isSmallDevice || !_isChatInProgress()) && !_isChatInProgressInSession() && egPopoutWindowOpenTimestamp === null) {

                    //removeEventListeners();
                    /* VA parameters */
                    //resetVAEnabledFlag(false);

                    var egIsChatLaunched = storageUtil.getValue("egIsChatLaunched", "sessionStorage");
                    if (egIsChatLaunched === null) {
                        _loadIframeForChat();
                    }
                }
            }
        };

        egainDockAi.stopCobrowseCallback = function (sessionId) {
            var iFrame = null;
            /*
             * EGS-38457:
             * Using popped out window reference to post the message if the chat is popped out.
             */
            if (true === _isPopoutOpen() && popoutWindow) {
                iFrame = popoutWindow;
            } else {
                iFrame = document.getElementById('egain-chat-iframe').contentWindow;
            }
            if (iFrame) {
                var message = {
                    value: sessionId,
                    caller: "EGLV_DOCK_CALLER_COBROWSE_STOP"
                };
                iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
            }
        };
        var isSmallDevice;

        var removeAllChatWrapperClasses = function (chatWrapper) {
            chatWrapper = chatWrapper || _getChatIframe();
            if (chatWrapper && chatWrapper.classList && "function" === typeof chatWrapper.classList.remove) {
                chatWrapper.classList.remove(minimizedChatClass);
                chatWrapper.classList.remove(minimizedVaClass);
                chatWrapper.classList.remove(maximizedClass);
                chatWrapper.classList.remove(launchChatClass);
                chatWrapper.classList.remove(launchVaClass);
                chatWrapper.classList.remove(launchHoverClass);
                chatWrapper.classList.remove(minimizedButtonPositionClass);
                chatWrapper.classList.remove(maximizedDockWindowPositionClass);
                chatWrapper.classList.remove(launchButtonPositionClass);
                chatWrapper.classList.remove(animationClass);
            }
        };

        var windowMessageListener = function (event) {
            if (event && event.data && "string" === typeof event.data) {
                try {
                    var message = JSON.parse(event.data);
                    isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
                    //EGS-60179 backward compatibility changes
                    if (message.proactiveDocked === '1' && message.bannerid == undefined) {
                        message.bannerid = bannerIdTemp;
                        window.postMessage(JSON.stringify(message), window.location.origin);
                    }
                    if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.Caller && message.Caller.indexOf("EGLV_DOCK") !== -1) {
                        switch (message.Method) {
                            case 'SET':
                                _setDataInBrowserStorage(message);
                                if (message.Key == "cbData" && message.Value && message.Value.cbLocale && window.eGain && window.eGain.cobrowse && window.eGain.cobrowse.setLocale) {
                                    window.eGain.cobrowse.setLocale(message.Value.cbLocale);
                                    if (MultiSubDomainSupport.IsRequired) {
                                        sessionStorage.setItem("cbAutoSessionId", message.Value.cbAutoSessionId);
                                        sessionStorage.setItem("cbAutostart", message.Value.cbAutostart);
                                        sessionStorage.setItem("egActId", message.Value.egActId);
                                        sessionStorage.setItem("cbLocale", message.Value.cbLocale);
                                    }
                                }
                                break;
                            case 'SET_COBROWSE_DATA':
                                storageUtil.setValue(message.Key, message.Value, "sessionStorage");
                                break;
                            case 'GET':
                                var iFrame = document.getElementById('egain-chat-iframe').contentWindow;
                                var response = {};
                                if (message.Key === "EgainChatParameter") {
                                    response = {
                                        value: egainDockAi.CustomerContextParameters,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else if (message.Key === "VhtIDs") {
                                    if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                                        var ids = window.EGAINCLOUD.Account.getAllIds();
                                        var vhtIds = { aId: ids.a, sId: ids.s, uId: ids.u };//'&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        if (!egainDockAi.VHDetails) {// This is undefined in case of docked chat offers
                                            egainDockAi.VHDetails = {};
                                        }
                                        egainDockAi.VHDetails.vhtIds = '&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        response = {
                                            value: vhtIds,
                                            caller: message.Caller,
                                            key: message.Key
                                        };
                                    }
                                } else if (message.Key === "EgainChatAttribute") {
                                    response = {
                                        value: egainDockAi.CustomerAttributes,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else {
                                    response = {
                                        value: storageUtil.getValue(message.Key, _mapStorageType(message.StorageType), message.IsConfidential),
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                }
                                // EGS-47211: key property is added to response object
                                iFrame.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'GET_COOKIE':
                                var iFrame = document.getElementById('egain-chat-iframe').contentWindow;
                                var cookieVal = storageUtil.getValue(message.Key, 'cookie', message.IsConfidential);
                                response = {
                                    value: cookieVal,
                                    caller: message.Caller
                                };
                                iFrame.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'REMOVE':
                                _removeDataFromBrowserStorage(message);
                                break;
                            case 'RESET_CHAT':
                                egainDockAi.isChatClosed = true;
                                //resets egainDockAi params to existingEgainDockParams, as egainDockAi gets override in _setParamsForExistingChat().
                                _resetExistingParams();
                                removeStylesForMaximized();
                                removeAllChatWrapperClasses();
                                if (egainDockAi.isChatInitPage && !egainDockAi.UseCustomButton && !(storageUtil.getValue("egDuplicateSession", "sessionStorage") === "true")) {
                                    egainDockAi.IsChatLaunched = false;
                                    document.getElementById('egain-chat-iframe').src = _getChatUrl() + "&docked=true";
                                } else {
                                    deleteChatIframe();
                                }
                                storageUtil.setValue("egIsChatReset", "true", "sessionStorage");   //EGS-73996
                                egainDockAi.UseCustomButton && message.Key === "useCustomButton" && storageUtil.deleteValue("egSessionId");
                                break;
                            case 'RESIZE_WINDOW':
                                var chatWrapper = _getChatIframe();
                                if (chatWrapper) {
                                    /*chatWrapper.style.height = message.Value + 'px';*/
                                    switch (message.Key) {
                                        case "EG_MINIMIZE":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(minimizedChatClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            minimizedButtonPositionClass = "eg-minimized-" + message.Value.position;
                                                            chatWrapper.classList.add(minimizedButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                removeStylesForMaximized();
                                                // Update launch button label to "Launch Chat" for AI agent
                                                updateLaunchButtonLabel(false);
                                                // Hide iframe from tab order and screen readers when minimized
                                                var chatIframeMin = document.getElementById("egain-chat-iframe");
                                                if (chatIframeMin) {
                                                    chatIframeMin.setAttribute('tabindex', '-1');
                                                    chatIframeMin.setAttribute('aria-hidden', 'true');
                                                }
                                                break;
                                            }
                                        case "EG_MINIMIZE_VA":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(minimizedVaClass);
                                                    chatWrapper.classList.remove("egain-gh-active");
                                                    chatWrapper.classList.remove("egain-gh-collapsed");
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            minimizedButtonPositionClass = "eg-minimized-" + message.Value.position;
                                                            chatWrapper.classList.add(minimizedButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                removeStylesForMaximized();
                                                // Update launch button label to "Launch Chat" for AI agent
                                                updateLaunchButtonLabel(false);
                                                break;
                                            }
                                        case "EG_MAXIMIZE":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(maximizedClass);
                                                    chatWrapper.classList.remove("egain-gh-active");
                                                    chatWrapper.classList.remove("egain-gh-collapsed");
                                                    var maximizeWindowPos = (egainDockAi.UseCustomButton && egainDockAi.maximizeWindowPosition);
                                                    if (maximizeWindowPos || message.Value) {
                                                        if (maximizeWindowPos || message.Value.position) {
                                                            maximizedDockWindowPositionClass = maximizeWindowPos
                                                                ? "eg-maximized-" + egainDockAi.maximizeWindowPosition
                                                                : "eg-maximized-" + message.Value.position;
                                                            chatWrapper.classList.add(maximizedDockWindowPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                addStylesForMaximized();
                                                // Update launch button label to "Close Chat" for AI agent
                                                updateLaunchButtonLabel(true);
                                                // Close dynamic greeting frame when chat is maximized
                                                var greetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                                                if (greetingFrame) {
                                                    greetingFrame.remove();
                                                }
                                                // Apply collapsing logic when chat overlay is maximized
                                                setTimeout(function () {
                                                    var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');
                                                    if (buttonFrame) {
                                                        buttonFrame.classList.add('collapsing');
                                                    }
                                                }, 100);
                                                break;
                                            }
                                        case "EG_LAUNCH_CHAT":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(launchChatClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            launchButtonPositionClass = "eg-launch-" + message.Value.position;
                                                            chatWrapper.classList.add(launchButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                // Close dynamic greeting frame when chat is launched
                                                var greetingFrame = document.getElementById('egain-chat-dynamic-greeting-frame');
                                                if (greetingFrame) {
                                                    greetingFrame.remove();
                                                }
                                                // Apply collapsing logic when dynamic greeting is false
                                                var isDynamicGreeting = egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.isDynamicGreeting;
                                                if (!isDynamicGreeting) {
                                                    setTimeout(function () {
                                                        var buttonFrame = document.getElementById('egain-chat-floating-launch-button-frame');
                                                        if (buttonFrame) {
                                                            buttonFrame.classList.add('collapsing');
                                                        }
                                                    }, 100);
                                                }
                                                break;
                                            }
                                        case "EG_LAUNCH_VA":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(launchVaClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            launchButtonPositionClass = "eg-launch-" + message.Value.position;
                                                            chatWrapper.classList.add(launchButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                break;
                                            }
                                        /*
                                         * Following cases are kept for backwards compatibility
                                         */
                                        case "EG_LAUNCH_HOVER":
                                            {
                                                if (chatWrapper.classList) {
                                                    chatWrapper.classList.add(launchHoverClass);
                                                }
                                                break;
                                            }
                                        case "EG_LAUNCH_HOVER_OUT":
                                            {
                                                if (chatWrapper.classList) {
                                                    chatWrapper.classList.remove(launchHoverClass);
                                                }
                                                break;
                                            }
                                        case "EG_REMOVE_ALL":
                                            {
                                                removeAllChatWrapperClasses(chatWrapper);
                                                break;
                                            }
                                        case "EG_GH_COLLAPSED": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-gh-collapsed");
                                                chatWrapper.classList.remove("egain-gh-active");
                                            }
                                            break;
                                        }
                                        case "EG_GH_ACTIVE": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-gh-active");
                                                chatWrapper.classList.remove("egain-gh-collapsed");
                                            }
                                            break;
                                        }
                                        case "EG_GH_CLOSED": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.remove("egain-gh-active");
                                                chatWrapper.classList.remove("egain-gh-collapsed");
                                            }
                                            break;
                                        }
                                        case "EG_WINDOW_EXPAND": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-window-expand");
                                            }
                                            break;
                                        }
                                        case "EG_WINDOW_SHRINK": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.remove("egain-window-expand");
                                            }
                                            break;
                                        }
                                    }
                                }
                                break;
                            case 'NOTIFY':
                                if ("COBROWSE_REQUEST" === message.Key) {
                                    /* Handler for cobrowse event */
                                    var cbUrl = message.Value;
                                    if (cbUrl && "string" === typeof cbUrl) {
                                        storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                                        storageUtil.setValue("egChatInProgress", "false");
                                        window.location.href = cbUrl;
                                    } else {
                                        window.eGain.cobrowse.startCobrowse();
                                    }
                                } else if ("COBROWSE_END_REQUEST" === message.Key) {
                                    if ("endsession" === message.Value) {
                                        window.eGainCB.validateAndTerminateCobrowse('endsession');
                                    }
                                } else if ("EG_ENABLE_TRACKER" === message.Key) {
                                    /* EGS-39950: Enable tracker calls for Onetag on click of chat launch button  */
                                    _enableTrackerCalls();
                                }
                                break;
                            case "PAGEPUSH":
                                if (message.Key === 'UrlToPush' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "CONTENTLINK":
                                if (message.Key === 'UrlToOpen' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "POPOUT":
                                if (message.Key === "POPOUT_START") {
                                    _convertDockedToPopup(message);
                                }
                                break;
                            case "SUB_DOMAIN_SUPPORT":
                                /*
                                 * Block for handling sub-domain support config
                                 */
                                {
                                    if ("MultiSubDomainSupportConfig" === message.Key && message.Value) {
                                        MultiSubDomainSupport.setConfigReceivedFromChat(JSON.parse(message.Value));
                                    }
                                    break;
                                }
                            case "SET_IFRAME_TITLE":
                                {
                                    var chatIframe = document.getElementById('egain-chat-iframe');
                                    if (chatIframe) {
                                        chatIframe.setAttribute('title', message.Value);
                                    }
                                }
                                break;
                            case "CHAT_APPLICATION_READY":
                                {
                                    _createChatButton(message.Value);
                                    // Make sendCustomMessage when chat is ready
                                    egainDockAi.sendCustomMessage = _sendCustomMessage;
                                }
                                break;
                            case 'FOCUS':
                                if (message.Key === "LAUNCH_BUTTON" && message.Value === "true") {
                                    focusFloatingLaunchButton();
                                }
                                break;
                            default:
                                break;
                        }
                    } else if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.caller && message.caller.indexOf("CUSTOM_BOT") !== -1) {
                        egainDockAi.notifyForCustomMessage(message);
                    } else if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.type && (message.type === "MESSAGE_SENT" || message.type === "MESSAGE_RECEIVED")) {
                        egainDockAi.notifyForCustomMessage(message);
                    }
                } catch (e) {
                }
            }
        };
        var egChatStateDataBeforeUnloading = {
            "isChatInProgress": false,
            "isPoppedOut": false,
            "isChatIframeExist": false,
            "parentLostWhileChatInProgressInPopout": false,
            "sid": ""
        };
        var _saveChatStateInStorage = function () {
            storageUtil.setValue("egChatStateBeforeUnload", JSON.stringify(egChatStateDataBeforeUnloading));
        };
        var _readChatStateFromStorage = function () {
            var savedChatState = storageUtil.getValue("egChatStateBeforeUnload");
            savedChatState = (savedChatState) ? JSON.parse(savedChatState) : null;
            return savedChatState;
        };
        /*
         * EGS-38265:
         * This function saves the chat state in to the local storage
         * to be used in scenarios when the parent page was disconnected when the chat was in progress in a popped out window
         * @returns {Boolean} true if the state was saved successfully
         */
        var _saveChatStateBeforeUnload = function () {
            var saved = false;
            var savedChatState = _readChatStateFromStorage();
            var save = "NEW";
            var currentSid = _getChatSessionId();
            if (savedChatState && savedChatState.sid) {
                if (currentSid) {
                    if (savedChatState.sid === currentSid) {
                        save = "UPDATE";
                    } else {
                        save = "RESET";
                    }
                } else {
                    save = "OLD";
                }
            }
            switch (save) {
                case "OLD":
                    {
                        egChatStateDataBeforeUnloading.sid = savedChatState.sid;
                        egChatStateDataBeforeUnloading.isChatInProgress = savedChatState.isChatInProgress;
                        egChatStateDataBeforeUnloading.isPoppedOut = savedChatState.isPoppedOut;
                        egChatStateDataBeforeUnloading.isChatIframeExist = savedChatState.isChatIframeExist;
                        break;
                    }
                case "UPDATE":
                    {
                        egChatStateDataBeforeUnloading.sid = savedChatState.sid;
                        egChatStateDataBeforeUnloading.isChatInProgress = _isChatInProgress();
                        egChatStateDataBeforeUnloading.isPoppedOut = _isPopoutOpen() || savedChatState.isPoppedOut;
                        egChatStateDataBeforeUnloading.isChatIframeExist = (null !== _getChatIframe());
                        break;
                    }
                case "RESET":
                case "NEW":
                default:
                    {
                        egChatStateDataBeforeUnloading.sid = currentSid;
                        egChatStateDataBeforeUnloading.isChatInProgress = _isChatInProgress();
                        egChatStateDataBeforeUnloading.isPoppedOut = _isPopoutOpen();
                        egChatStateDataBeforeUnloading.isChatIframeExist = (null !== _getChatIframe());
                        break;
                    }
            }
            currentSid && _saveChatStateInStorage();
            saved = true;
            if (!(isSafari || iOS))
                return saved;
        };
        /*
         * EGS-38265:
         * Following should be invoked on window unload everytime
         * and not only when the chat frame exists
         */
        window.addEventListener((iOS || isSafari) ? "pagehide" : "unload", _saveChatStateBeforeUnload);
        // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
        if (isSafari || (android && isChrome))
            window.addEventListener("beforeunload", _saveChatStateBeforeUnload);

        // EGS-48039 fix
        if (iOS) {
            window.addEventListener('pageshow', function (event) {
                if (event.persisted) {
                    deleteChatIframe();
                    loadDockChat();
                }
            });
        }

        var windowUnloadListener = function () {
            var chatIframe = _getChatIframe();
            var isDockedChatInProgress = _isChatInProgress();
            var isDockedChatInProgressInSession = storageUtil.getValue("egChatInProgress", "sessionStorage") === "true";
            // identify and save the state (into local storage) of the chat before unloading
            if (true === isDockedChatInProgressInSession && chatIframe !== null) {
                var isDuplicateSession = ("true" === storageUtil.getValue("egDuplicateSession", "sessionStorage")) ? true : false;
                if (!isDuplicateSession) {
                    storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                    if (true === isDockedChatInProgress) {
                        storageUtil.setValue("egChatInProgress", "false");
                    }
                } else {
                    storageUtil.deleteValue("egDuplicateSession", "sessionStorage");
                }
            }
        };

        var _addEventListeners = function () {
            /* Listener for Getting and Setting localstorage values */
            window.addEventListener('message', windowMessageListener);
            window.addEventListener((iOS || isSafari) ? "pagehide" : "unload", windowUnloadListener);
            // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
            if (isSafari || (android && isChrome))
                window.addEventListener("beforeunload", windowUnloadListener);
        };
        var removeEventListeners = function () {
            /* Listener for Getting and Setting localstorage values */
            window.removeEventListener('message', windowMessageListener);
            window.removeEventListener((iOS || isSafari) ? "pagehide" : "unload", windowUnloadListener);
            // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
            if (isSafari || (android && isChrome))
                window.removeEventListener("beforeunload", windowUnloadListener);
        };

        var deleteChatIframe = function () {
            var chatIframe = _getChatIframe();
            removeAllChatWrapperClasses(chatIframe);
            if (chatIframe !== null) {
                chatIframe.parentNode.removeChild(chatIframe);
            }
            removeEventListeners();
        };

        var checkIOSTablet = function () {
            var ua = navigator.userAgent;
            return ua.match(/iPad/);
        };
        var isVisitorIOSTablet = checkIOSTablet() ? true : false;

        var removeStylesForMaximized = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            if (isSmallDevice || isVisitorIOSTablet) {
                document.body.classList.remove("eg-chat-maximized");
            }
        };

        var addStylesForMaximized = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            if (isSmallDevice || isVisitorIOSTablet) {
                document.body.classList.add("eg-chat-maximized");
            }
        };

        // EGS-78008: Chat template not loading when slash is added in server url
        // validateServerURL needs to be called before going into the chat iframe loading flow. 
        // This is to ensure that the serverURL does not contain slash at the end.
        function removeTrailingSlashFromServerURL() {
            if (!egainDockAi || !egainDockAi.serverURL) {
                return;
            }
            var serverUrl = egainDockAi.serverURL;
            if (serverUrl[serverUrl.length - 1] === '/') {
                serverUrl = serverUrl.slice(0, -1);
                egainDockAi.serverURL = serverUrl;
            }
        }
        removeTrailingSlashFromServerURL();

        // Handle greetingContext for floating bubble
        egainDockAi.greetingContext = null;
        egainDockAi.setGreetingContext = function (greetingContextObj) {
            if (greetingContextObj && typeof greetingContextObj === 'object') {
                // Store the greetingContext
                egainDockAi.greetingContext = greetingContextObj;
            }
        };

        if (egainDockAi.CallQueue) {
            while (fn = egainDockAi.CallQueue.shift()) {
                if (egainDockAi[fn.name]) {
                    egainDockAi[fn.name].apply(null, fn.args);
                }
            }
        }

        function getDeploymentInfo(serverURL) {
            var deploymentInfoUrl = serverURL + "/system/deploymentInfo";
            return fetch(deploymentInfoUrl)
                .then(function (response) { return response.json(); })
        }

        function getMetaData(apiDomain) {
            var metaDataURL = "https://" + apiDomain + "/core/authmgr/v3/metadata/deployment";
            return fetch(metaDataURL)
                .then(function (metaDataResponse) { return metaDataResponse.json(); })
        }

        function getAnonymousToken(metaData, tenantId) {
            if (!metaData || !tenantId) return;
            var anonymousTokenUrl = metaData.authenticationDetails.oAuthAnonymousCustomer[0].accessTokenURL.replace("<DOMAIN_NAME>", tenantId);
            var apiPermissionPrefix = metaData.apiMetadata && metaData.apiMetadata.CORE && metaData.apiMetadata.CORE.apiPermissionPrefix;
            apiPermissionPrefix = apiPermissionPrefix || "";

            var scopes = [
                // "knowledge.portalmgr.manage",
                "core.aiservices.read",
                // "core.customermgr.read"
            ];
            if (apiPermissionPrefix) {
                scopes = scopes.map(function (scope) { return apiPermissionPrefix + scope; });
            }

            var body = {
                client_id: "clientId",
                client_secret: "clientSecret",
                grant_type: "client_credentials",
                scope: scopes.join(" "),
            };

            body = Object.keys(body)
                .map(function (key) {
                    return encodeURIComponent(key) + "=" + encodeURIComponent(body[key]);
                })
                .join("&");
            var options = {
                method: "POST",
                headers: {
                    "content-type": "application/x-www-form-urlencoded",
                    Accept: "application/json",
                },
                body: body,
            };
            return fetch(anonymousTokenUrl, options)
                .then(function (tokenResponse) { return tokenResponse.json(); })
        }

        function getAiAgentDetails(options, version) {
            var requestObj = {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + options.anonymousToken,
                    "Content-Type": "application/json"
                },
            };

            var url = "https://" + options.apiDomain + "/core/aiservices/v4/aiagent/agent/" + options.agentId;
            if (version === "v2") {
                url = "https://" + options.apiDomain + "/core/aiservices/v4/aiagent/details/agent/" + options.agentId;
            }
            return fetch(url, requestObj).then(function (req) { return req.json(); })
        }

        function getAiAgentLocale(aiAgentDetails) {
            var selectedLocale = "en-US";
            var availableLocales = {
                "ar-SA": true,
                "cs-CZ": true,
                "da-DA": true,
                "da-DK": true,
                "de-DE": true,
                "el-GR": true,
                "en-GB": true,
                "en-US": true,
                "es-ES": true,
                "fi-FI": true,
                "fr-CA": true,
                "fr-FR": true,
                "hr-HR": true,
                "hu-HU": true,
                "it-IT": true,
                "ja-JA": true,
                "ja-JP": true,
                "ko-KO": true,
                "ko-KR": true,
                "nb-NO": true,
                "nl-NL": true,
                "nn-NO": true,
                "pl-PL": true,
                "pt-BR": true,
                "pt-PT": true,
                "ro-RO": true,
                "ru-RU": true,
                "sk-SK": true,
                "sr-SR": true,
                "sv-SE": true,
                "sv-SV": true,
                "th-TH": true,
                "tr-TR": true,
                "zh-CN": true,
                "zh-TW": true
            };
            if (availableLocales[aiAgentDetails.languageCode]) {
                selectedLocale = aiAgentDetails.languageCode;
            }

            return selectedLocale;
        }

        function getFloatingButtonDOM() {
            var buttonFrame = document.getElementById("egain-chat-floating-launch-button-frame");
            return buttonFrame && buttonFrame.contentDocument.getElementById("egain-chat-floating-launch-button");
        }

        function focusFloatingLaunchButton() {
            var launchButton = getFloatingButtonDOM();
            if (launchButton && typeof launchButton.focus === "function") {
                launchButton.focus();
                return true;
            }
        }

        // Update launch button aria-label and tabindex based on chat state (only for AI agent)
        function updateLaunchButtonLabel(isOpen) {
            if (!_isAiAgent()) {
                return;
            }
            var launchButton = getFloatingButtonDOM();
            if (launchButton && egainDockAi.translations) {
                var label = isOpen
                    ? (egainDockAi.translations.EG_CLOSE_CHAT)
                    : (egainDockAi.translations.EG_LAUNCH_CHAT);
                launchButton.setAttribute('aria-label', label);
            }

            // Update tabindex on chat iframe - add to tab order when chat is open so Tab can enter it
            var chatIframe = document.getElementById("egain-chat-iframe");
            if (chatIframe) {
                chatIframe.setAttribute('tabindex', isOpen ? '0' : '-1');
                chatIframe.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
            }
        }

        // Function to fetch dynamic greeting for floating launch button
        function fetchDynamicGreeting(options) {
            var apiDomain = options.apiDomain;
            var agentId = options.agentId;
            var anonymousToken = options.anonymousToken;

            // Prepare greeting context payload
            var greetingPayload = egainDockAi.greetingContext || { user_context: {} };
            // API call to get dynamic greeting for floating button
            var greetingUrl = "https://" + apiDomain + "/core/aiservices/v4/aiagent/chat/agent/" + agentId + "/greeting";
            var greetingRequestObj = {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + anonymousToken,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(greetingPayload)
            };

            return fetch(greetingUrl, greetingRequestObj)
                .then(function (greetingResponse) {
                    if (greetingResponse.ok) {
                        return greetingResponse.json();
                    }
                })
                .then(function (greetingData) {
                    // Store the dynamic greeting message for floating button
                    var dynamicgreetingMessage = greetingData && greetingData.greeting;
                    egainDockAi.aiAgentDetails.dynamicgreetingMessage = egainDockAi.aiAgentDetails.dynamicgreetingMessage || {};
                    egainDockAi.aiAgentDetails.dynamicgreetingMessage = dynamicgreetingMessage;

                    var escalationData = storageUtil.getValue("egAiAgentEscalationData", "sessionStorage");
                    var isEscalated = false;
                    if (escalationData) {
                        try {
                            var parsedEscalationData = JSON.parse(escalationData);
                            if (parsedEscalationData && parsedEscalationData.escalated === true) {
                                isEscalated = true;
                            }
                        } catch (e) {
                            console.error('Error parsing escalation data:', e);
                        }
                    }

                    if (!isEscalated) {
                        createDynamicGreetingBubbleFrame(dynamicgreetingMessage);
                        var attemptCount = 0;
                        var maxAttempts = 600; // 600 * 100ms = 60 seconds
                        var sendCustomMessageObserver = setInterval(function() {
                            attemptCount++;
                            if (egainDockAi.sendCustomMessage) {
                                clearInterval(sendCustomMessageObserver);
                                egainDockAi.sendCustomMessage({
                                    "key": "set_dynamic_greeting_message",
                                    "caller": "DOCKED_CHAT_LAUNCH",
                                    "value": dynamicgreetingMessage
                                });
                            } else if (attemptCount >= maxAttempts) {
                                clearInterval(sendCustomMessageObserver);
                                console.warn("Docked chat: sendCustomMessage not available after 1 min (chat iframe may not have loaded)");
                            }
                        }, 100);
                    }
                })
                .catch(function (error) {
                    console.log("Error fetching dynamic greeting test", error);

                });
        }

        // Load aiAgent flow
        function launchAiAgent() {
            var scriptAttributes = egainDockAi.scriptParameters;
            if (!scriptAttributes) return;

            if (egainDockAi.scriptParameters && egainDockAi.scriptParameters.preview === "true") {
                egainDockAi.SetChatLaunched();
            }
            var serverURL = scriptAttributes.serverurl;
            egainDockAi.serverURL = scriptAttributes.serverurl + "/system";
            var agentId = scriptAttributes.agentid;
            var cachedSessionId = null;
            try {
                var egAiAgentCache = storageUtil.getValue("egAiAgentCache", "sessionStorage");
                egAiAgentCache = egAiAgentCache && JSON.parse(egAiAgentCache);
                egAiAgentCache = egAiAgentCache || {};
                var cachedAiAgentData = egAiAgentCache[agentId];
                var cacheCreationTime = cachedAiAgentData && cachedAiAgentData.lastUpdated && new Date(cachedAiAgentData.lastUpdated).getTime();
                var lastAgentId = egAiAgentCache.lastAgentId;
                if (lastAgentId !== agentId) {
                    storageUtil.deleteValues([
                        "egChatInProgress",
                        "conversationState",
                        "egAwaitingEvtDone",
                        "waitTimeStart",
                        "egAiAgentEscalationData"
                    ], "sessionStorage");

                    storageUtil.deleteValues([
                        "EGAIN_AV_CHAT_STATE_DATA",
                        "egSessionId",
                        "egFetchFromStorage",
                        "EgainLastRequestId"
                    ], "localStorage");
                }

                // 24 hours in milliseconds
                var cacheExpiryTime = 24 * 60 * 60 * 1000;
                if ((Date.now() - cacheCreationTime) >= cacheExpiryTime) {
                    egAiAgentCache && delete egAiAgentCache[agentId];
                    storageUtil.setValue("egAiAgentCache", JSON.stringify(egAiAgentCache), "sessionStorage");
                } else {
                    cachedSessionId = cachedAiAgentData && cachedAiAgentData.sessionId;
                }
            } catch (e) { console.log(e); }

            if (serverURL) {
                getDeploymentInfo(serverURL)
                    .then(function (deploymentInfo) {
                        var domainHint = deploymentInfo.domainHint;
                        var tenantId = deploymentInfo.tenantId;
                        var apiDomain = deploymentInfo.apiDomain;
                        var aiAgentDomain = deploymentInfo.aiAgentDomain;
                        if (apiDomain) {
                            getMetaData(apiDomain)
                                .then(function (metaData) {

                                    getAnonymousToken(metaData, tenantId)
                                        .then(function (anonymousTokenObj) {
                                            var architecture = "v2";
                                            getAiAgentDetails({
                                                apiDomain: apiDomain,
                                                agentId: agentId,
                                                anonymousToken: anonymousTokenObj && anonymousTokenObj.access_token
                                            }, architecture).then(function (aiAgentDetails) {
                                                if (aiAgentDetails) {
                                                    aiAgentDetails.sessionId = cachedSessionId || aiAgentDetails.sessionId;
                                                    egainDockAi.aiAgentDetails = aiAgentDetails || {};
                                                    var chatbotConfig = {};
                                                    chatbotConfig.aiAgentId = agentId;
                                                    chatbotConfig.serverURL = serverURL;
                                                    egainDockAi.aiAgentDetails.chatbotConfig = chatbotConfig;
                                                    egainDockAi.aiAgentDetails.deploymentInfo = deploymentInfo;
                                                    egainDockAi.aiAgentDetails.architecture = architecture;
                                                    egainDockAi.aiAgentDetails.additionalParameters = egainDockAi.scriptParameters;
                                                    egainDockAi.Locale = getAiAgentLocale(aiAgentDetails);
                                                    // Store API credentials for later use with floating button
                                                    egainDockAi.apiCredentials = {
                                                        apiDomain: apiDomain,
                                                        agentId: agentId,
                                                        anonymousToken: anonymousTokenObj && anonymousTokenObj.access_token
                                                    };

                                                    if (egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.brandDetails
                                                        && (egainDockAi.aiAgentDetails.brandDetails.switch === "on"
                                                            || (egainDockAi.aiAgentDetails.brandDetails.switch === "on"
                                                                && egainDockAi.scriptParameters.preview === "true"
                                                                && window.origin === serverURL))) {
                                                        egainDockAi.launchChat();
                                                        // Fetch dynamic greeting for floating button if greetingContext is set
                                                        if (aiAgentDetails && aiAgentDetails.isDynamicGreeting) {
                                                            egainDockAi.aiAgentDetails.greetingContext = egainDockAi.greetingContext;

                                                            setTimeout(function () {
                                                                fetchDynamicGreeting({
                                                                    apiDomain: apiDomain,
                                                                    agentId: agentId,
                                                                    anonymousToken: anonymousTokenObj && anonymousTokenObj.access_token
                                                                }).catch(function (error) {
                                                                    // Launch chat anyway if there's an error
                                                                    console.log("Error fetching greeting, launching chat anyway");
                                                                });
                                                            },  1000);
                                                        }
                                                    }
                                                    storageUtil.setValue("egAiAgentInitiateData", JSON.stringify({
                                                        "aiAgentDetails": egainDockAi.aiAgentDetails
                                                    }));
                                                } else {
                                                    storageUtil.deleteValue("egAiAgentCache", "sessionStorage");
                                                }
                                            }).catch(function (error) {
                                                console.log("Error in fetching AiAgent details", error);
                                            });
                                        });
                                });
                        }
                    }).catch(function (error) {
                        console.log(error);
                    })
            } else if (egAiAgentInitiateData) {
                egainDockAi.aiAgentDetails = egAiAgentInitiateData.aiAgentDetails || {};
                if (egainDockAi.aiAgentDetails && egainDockAi.aiAgentDetails.brandDetails
                    && (egainDockAi.aiAgentDetails.brandDetails.switch === "on" || (egainDockAi.scriptParameters.preview === "true" && window.origin === serverURL))) {
                    egainDockAi.launchChat();
                } else {
                    storageUtil.deleteValue("egAiAgentCache", "sessionStorage");
                }
            }
        }

        var isAigentWidget = egainDockAi.scriptParameters && (egainDockAi.scriptParameters.widgetType === "aiAgent" || egainDockAi.scriptParameters.agentid);
        if (isAigentWidget) {
            launchAiAgent();
        }

        var loadDC = function () {
            if (typeof document.body !== 'undefined' && document.body !== null)
                loadDockChat();
            else
                setTimeout(loadDC, 100);
        };
        window.egainDockAi = egainDockAi;


        loadDC();
        var obj = {
            Value: true,
            Caller: "EGLV_DOCK",
            Key: "dockedChatLoaded"
        };
        window.postMessage(JSON.stringify(obj), window.location.origin);
    } else {
        // eGain chat
        var getUrlParameter = function (name) {
            var ret = null;
            if (name && "string" === typeof name) {
                name = name.replace(/[\[]/, "\\\[").replace(/[\]]/, "\\\]");
                var regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
                var results = regex.exec(location.search);
                if (results && 2 <= results.length) {
                    ret = decodeURIComponent(results[1].replace(/\+/g, " "));
                }
            }
            return ret;
        };
        var isEgXsMode = ("true" === getUrlParameter("eg_tb_mode"));
        var document = window.document;
        var isSafari = !!navigator.userAgent.match(/Version\/[\d\.]+.*Safari/);
        var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        var android = /android/i.test(navigator.userAgent);
        var isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
        var bannerIdTemp = "";
        /*
         * A non-empty default class has to be provided else an error will be thrown and no class will be added
         */
        var minimizedChatClass = "egain-minimized";
        var minimizedVaClass = "egain-minimized-va";
        var maximizedClass = "egain-maximized";
        var launchChatClass = "egain-launch-chat";
        var launchVaClass = "egain-launch-va";
        var launchHoverClass = "egain-launch-hover";
        var maximizedDockWindowPositionClass = "eg-maximized-right-bottom";
        var minimizedButtonPositionClass = "eg-minimized-right-bottom";
        var launchButtonPositionClass = "eg-launch-right-bottom";
        var animationClass = "eg-animate";
        var hoverClass = "eg-hover";

        function StorageUtil(storageType) {
            this.storageType = storageType ? storageType : 'localStorage';
        }
        StorageUtil.prototype._getStorageType = function (requiredStorageType, IsConfidential) {
            return (true === MultiSubDomainSupport.IsRequired && true !== IsConfidential) ? MultiSubDomainSupport.StorageType
                : this._getRequiredStorageType(requiredStorageType);
        };
        StorageUtil.prototype._getRequiredStorageType = function (requiredStorageType) {
            return requiredStorageType ? requiredStorageType : this.storageType;
        };
        StorageUtil.prototype.getValue = function (key, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            try {
                switch (storage) {
                    case "localStorage":
                        return window.localStorage.getItem(key);
                        break;
                    case "sessionStorage":
                        return window.sessionStorage.getItem(key);
                        break;
                    case "cookie":
                        return getCookie(key);
                        break;
                    default:
                        return null;
                        break;
                }
            } catch (e) {
                console.log('Storage is not supported.');
                return null;
            }
        };
        StorageUtil.prototype.getValues = function (keyArr, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            var result = {};
            try {
                for (var i in keyArr) {
                    var key = keyArr[i];
                    if (key) {
                        switch (storage) {
                            case "localStorage":
                                result[key] = window.localStorage.getItem(key);
                                break;
                            case "sessionStorage":
                                result[key] = window.sessionStorage.getItem(key);
                                break;
                            case "cookie":
                                result[key] = getCookie(key);
                                break;
                            default:
                                break;
                        }
                    }
                }
            } catch (e) {
                console.log('Storage is not supported.');
            }
            return result;
        };
        StorageUtil.prototype.setValue = function (key, value, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            try {
                switch (storage) {
                    case "localStorage":
                        window.localStorage.setItem(key, value);
                        MultiSubDomainSupport.settingInStorage(key, value, storage);
                        break;
                    case "sessionStorage":
                        window.sessionStorage.setItem(key, value);
                        MultiSubDomainSupport.settingInStorage(key, value, storage);
                        break;
                    case "cookie":
                        setCookie(key, value, this._getRequiredStorageType(storageType), IsConfidential);
                        break;
                    default:
                        break;
                }
            } catch (e) {
                console.log('Storage is not supported.');
            }
        };
        StorageUtil.prototype.setValues = function (keyValuePairs, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            var keys = Object.keys(keyValuePairs);
            for (var i in keys) {
                var key = keys[i];
                if (key) {
                    switch (storage) {
                        case "localStorage":
                            window.localStorage[key] = keyValuePairs[key];
                            MultiSubDomainSupport.settingInStorage(key, keyValuePairs[key], storage);
                            break;
                        case "sessionStorage":
                            window.sessionStorage[key] = keyValuePairs[key];
                            MultiSubDomainSupport.settingInStorage(key, keyValuePairs[key], storage);
                            break;
                        case "cookie":
                            setCookie(key, keyValuePairs[key], this._getRequiredStorageType(storageType), IsConfidential);
                            break;
                        default:
                            break;
                    }
                }
            }
        };
        StorageUtil.prototype.deleteValue = function (key, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            if (key) {
                switch (storage) {
                    case "localStorage":
                        window.localStorage.removeItem(key);
                        MultiSubDomainSupport.removingFromStorage(key, storage);
                        break;
                    case "sessionStorage":
                        window.sessionStorage.removeItem(key);
                        MultiSubDomainSupport.removingFromStorage(key, storage);
                        break;
                    case "cookie":
                        deleteCookie(key);
                        break;
                    default:
                        break;
                }
            }
        };
        StorageUtil.prototype.deleteValues = function (keyArr, storageType, IsConfidential) {
            var storage = this._getStorageType(storageType, IsConfidential);
            for (var i in keyArr) {
                var key = keyArr[i];
                if (key) {
                    switch (storage) {
                        case "localStorage":
                            window.localStorage.removeItem(key);
                            MultiSubDomainSupport.removingFromStorage(key, storage);
                            break;
                        case "sessionStorage":
                            window.sessionStorage.removeItem(key);
                            MultiSubDomainSupport.removingFromStorage(key, storage);
                            break;
                        case "cookie":
                            deleteCookie(key);
                            break;
                        default:
                            break;
                    }
                }
            }
        };
        /*
         * Function to get value for a cookie.
         * It is an enhanced version of the function on https://stackoverflow.com/questions/10730362/get-cookie-by-name
         * It resolves three issues: multiple cookies set with same name
         * and get the value of the first cookie if two or more cookies are set with the same name
         * and it can handle regex reserved characters that otherwise create issue if regular expression is being used.
         * @param {type} name. Non-empty String. Name of the cookie
         * @returns {unresolved} String. Value of the first cookie with the same name if found else null.
         */
        var getCookie = function (name) {
            var cookieVal = null;
            if (name && "string" === typeof name) {
                var allCookiesString = document.cookie;
                var cookiesString = "; " + allCookiesString;
                var parts = cookiesString.split("; " + name + "=");
                //Remove the first element as it is empty
                parts.shift();
                if (1 <= parts.length) {
                    cookieVal = parts.shift().split(";").shift();
                }
            }
            return cookieVal;
        };
        /*
         * Function to set a cookie depending upon the storage type as required
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @param {type} value. String, value of the cookie. If not string then the cookie will not be created.
         * @param {type} storageType. String, storage type required.
         * @returns {Boolean} true if cookie is created else false.
         */
        var setCookie = function (name, value, storageType, IsConfidential) {
            /*
             * If the storageType is localStorage
             * then set the expiry period to 1 hour to create the persitent cookie
             * else create the session cookie
             * 3600000 milli seconds = 1 * 60 * 60 * 1000 (1 hour)
             */
            var expiryPeriod = ("localStorage" === storageType) ? 3600000 : null;
            return setCookieWithExpiryPeriod(name, value, expiryPeriod, IsConfidential);
        };
        /*
         * Function to set a cookie.
         * It is an enhanced version of the function on https://www.w3schools.com/js/js_cookies.asp
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @param {type} value. String, value of the cookie. If not string then the cookie will not be created.
         * @param {type} expiryPeriod. Number, cookie expiry period in milliseconds. If invalid then it will be created as a session cookie.
         * @returns {Boolean} true if cookie is created else false.
         */
        var setCookieWithExpiryPeriod = function (name, value, expiryPeriod, IsConfidential) {
            var cookieSet = false;
            var isSecure = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.IsCookieSecured : false;
            var canCookieBeCreated = (true !== IsConfidential || true === isSecure);
            if (true === canCookieBeCreated && name && "string" === typeof name && "string" === typeof value) {
                var domainString = "";
                var domain = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.CookieParentDomain : null;
                if (domain && "string" === typeof domain) {
                    domainString = "; domain=" + domain;
                }
                var pathString = "";
                var path = (true === MultiSubDomainSupport.isRequiredForCookie()) ? MultiSubDomainSupport.CookiePath : null;
                if (path && "string" === typeof path) {
                    pathString = "; path=" + path;
                }
                var expires = "";
                if ("number" === typeof expiryPeriod) {
                    var date = new Date();
                    date.setTime(date.getTime() + (expiryPeriod));
                    expires = "; expires=" + date.toUTCString();
                }
                var secureString = "";
                if (true === isSecure) {
                    secureString = "; secure";
                }
                document.cookie = name + "=" + value + domainString + pathString + expires + secureString;
                cookieSet = true;
            }
            return cookieSet;
        };
        /*
         * Function to delete a cookie.
         * It is an enhanced version of the function on https://www.w3schools.com/js/js_cookies.asp
         * @param {type} name. String, name of the cookie. If invalid then the cookie will not be created.
         * @returns {Boolean} true if cookie is deleted else false.
         */
        var deleteCookie = function (name) {
            var deleted = false;
            if (name && "string" === typeof name) {
                /*
                 * Setting the expiry period to one week in past to delete it
                 * 604800000 milli seconds = 1 * 7 * 24 * 60 * 60 * 1000 (1 week)
                 */
                var expiryPeriod = -604800000;
                setCookieWithExpiryPeriod(name, "", expiryPeriod);
                deleted = true;
            }
            return deleted;
        };
        /* This is the domain of egain instance chat would be deployed to*/

        var egainDockChat = window.egainDockChat || {};
        // created clone of egainDockChat object for using it in _resetExistingParams(), as egainDockChat gets override in _setParamsForExistingChat method.
        var existingEgainDockParams = JSON.parse(JSON.stringify(egainDockChat));

        egainDockChat.egainDockChatParameters = {};
        egainDockChat.eglvchathandle = null;

        egainDockChat.isChatClosed = true;
        egainDockChat.isChatInitPage = false;

        var storageUtil = new StorageUtil();
        var domainRegex = /^((?:https?:\/\/)?(?:www\.)?([^\/]+))/i;
        var egainDockChatDomain;
        var ENTRY_POINT_PARAM = "entryPointId";
        var LOCALE_PARAM = "locale";
        var POST_ATTRIBUTES_PARAM = "postChatAttributes";
        var DEBUG_PARAM = "debug";
        var INTEGRATION_TYPE_PARAM = "integrationType";

        var MultiSubDomainSupport = {
            "StorageType": "cookie",
            "IsRequired": false,
            "CookieParentDomain": null,
            "CookiePath": "/",
            "IsCookieSecured": true,
            "IsCookieCompressionRequired": true,
            "setInStorage": {},
            /*
             * This method save the key, value and storage type in an object
             * so that the key-value pairs can be moved from the storage to cookie if sub-domain support is required
             * @param {type} key
             * @param {type} value
             * @param {type} storage
             * @returns {undefined}
             */
            "settingInStorage": function (key, value, storage) {
                if (key && "string" === typeof key
                    && storage && "string" === typeof storage) {
                    this.setInStorage[storage] = this.setInStorage[storage] || {};
                    this.setInStorage[storage][key] = value;
                }
            },
            "removingFromStorage": function (key, storage) {
                if (key && "string" === typeof key
                    && storage && "string" === typeof storage
                    && this.setInStorage[storage]) {
                    delete this.setInStorage[storage][key];
                }
            },
            "resetSetInStorage": function () {
                this.setInStorage = {};
            },
            "moveStorageToCookie": function () {
                if (true === MultiSubDomainSupport.isRequiredForCookie()) {
                    var thisSetInStorage = this.setInStorage;
                    Object.keys(thisSetInStorage).forEach(function (storage) {
                        if (storage && window[storage]) {
                            var keyValuePairs = thisSetInStorage[storage];
                            if (keyValuePairs) {
                                Object.keys(keyValuePairs).forEach(function (key) {
                                    //set it again, but this time it will be set to cookie
                                    storageUtil.setValue(key, keyValuePairs[key], storage);
                                    /*
                                     * explicitly delete it from the storage
                                     * since storageUtil.deleteValue won't work (will try to delete it from cookie)
                                     */
                                    if ("function" === typeof window[storage].removeItem) {
                                        window[storage].removeItem(key);
                                    }
                                });
                            }
                        }
                    });
                }
            },
            /*
             * This function set the sub domain related configurations
             * @param {type} Config object as key-value pairs
             * @returns {undefined}
             */
            "setConfig": function (config) {
                /*
                 * Read the values from the config parameter
                 * ONLY IF the sub domain support is required
                 * AND the parent domain is set
                 * ELSE use the default values and fallback to web storage
                 */
                if (config
                    && config.IsRequired && "boolean" === typeof config.IsRequired
                    && config.CookieParentDomain && "string" === typeof config.CookieParentDomain) {
                    this.IsRequired = config.IsRequired;
                    this.CookieParentDomain = config.CookieParentDomain;
                    this.CookiePath = (config.CookiePath && "string" === typeof config.CookiePath)
                        ? config.CookiePath : this.CookiePath;
                    this.IsCookieSecured = ("boolean" === typeof config.IsCookieSecured)
                        ? config.IsCookieSecured : this.IsCookieSecured;
                    this.IsCookieCompressionRequired = ("boolean" === typeof config.IsCookieCompressionRequired)
                        ? config.IsCookieCompressionRequired : this.IsCookieCompressionRequired;
                }
            },
            /*
             * This function get the sub domain related configurations
             * @returns {Object} Config object as key-value pairs
             */
            "getConfig": function () {
                var config = {};
                config.IsRequired = this.IsRequired;
                config.CookieParentDomain = this.CookieParentDomain;
                config.CookiePath = this.CookiePath;
                config.IsCookieSecured = this.IsCookieSecured;
                config.IsCookieCompressionRequired = this.IsCookieCompressionRequired;
                return config;
            },
            /*
             * This method saves the sub domain related config on the client cache
             * @returns {undefined}
             */
            "saveConfig": function () {
                if ((true === MultiSubDomainSupport.isRequiredForCookie())) {
                    storageUtil.setValue("egSubDomainSupportConfig", JSON.stringify(this.getConfig()), "cookie");
                }
            },
            /*
             * This method reads the sub domain related config from the client cache
             * @returns {Object} Config object as key-value pairs OR null if not set
             */
            "readConfig": function () {
                var config = storageUtil.getValue("egSubDomainSupportConfig", "cookie");
                if (config) {
                    config = JSON.parse(config);
                }
                return config;
            },
            /*
             * This function set the sub domain related configurations
             * @param {type} config MultiSubDomainSupport configuration object received from the chat template
             * @returns {undefined}
             */
            "setConfigReceivedFromChat": function (config) {
                //override config with admin script config if available
                var adminConfig;
                if (!egainDockChat.multiSubDomainSupport) {
                    adminConfig = storageUtil.getValue("MultiSubDomainSupportConfig", "sessionStorage") ? JSON.parse(storageUtil.getValue("MultiSubDomainSupportConfig", "sessionStorage")) : "";
                } else {
                    adminConfig = egainDockChat.multiSubDomainSupport;
                    storageUtil.setValue("MultiSubDomainSupportConfig", JSON.stringify(adminConfig), "sessionStorage");
                }
                config = adminConfig || config;
                //check, set and move the variables if required
                this.setAndMoveVariables(config);
                //Save the config
                this.saveConfig();
            },
            "setAndMoveVariables": function (config) {
                var isMoveRequired = (config && false === this.IsRequired && true === config.IsRequired);
                //Set the config
                this.setConfig(config);
                if (true === isMoveRequired) {
                    //move the variables
                    this.moveStorageToCookie();
                } else {
                    //reset the object
                    this.resetSetInStorage();
                }
            },
            /*
             * This method reads the sub domain related config from the client cache and set it
             * @returns {undefined}
             */
            "readAndSetConfig": function () {
                this.setConfig(this.readConfig());
            },
            "isRequiredForCookie": function () {
                return (true === this.IsRequired && "cookie" === this.StorageType);
            }
        };
        /*
         * Immediately read and load the saved sub domain config
         */
        MultiSubDomainSupport.readAndSetConfig();

        var _isPopoutOpen = function () {
            return storageUtil.getValue("egPopoutWindow", "sessionStorage") === "true";
        };
        var _isChatInProgress = function () {
            return storageUtil.getValue("egChatInProgress") === "true";
        };
        var _isChatInProgressInSession = function () {
            return storageUtil.getValue("egChatInProgress", "sessionStorage") === "true";
        };
        var _getChatIframe = function () {
            return document.getElementById("egain-chat-wrapper");
        };
        var _getChatSessionId = function () {
            return storageUtil.getValue("egSessionId");
        };
        var _getTemplateName = function () {
            return egainDockChat.Template ? egainDockChat.Template.toLowerCase() : 'aqua';
        };

        var _isStorageSupported = function () {
            var test = "eg-chat-test";
            try {
                localStorage.setItem(test, test);
                localStorage.removeItem(test);
                return true;
            } catch (e) {
                console.log("Localstorage is not supported");
                return false;
            }
        };

        var _isCookieSupported = function () {
            if (navigator.cookieEnabled) {
                return true;
            } else {
                console.log("Cookies are disabled");
                return false;
            }
        };


        var _validateApplicationState = function () {
            return _isStorageSupported() && _isCookieSupported();
        };

        var _setParamsForExistingChat = function () {
            var egainChatInitiateData = storageUtil.getValue("egChatInitiateData");

            egainChatInitiateData = egainChatInitiateData ? JSON.parse(egainChatInitiateData) : null;
            /* VA data */
            var egainVAInitiateData = storageUtil.getValue("egVAInitiateData", "sessionStorage");

            if (egainChatInitiateData !== null) {
                egainDockChat.serverURL = egainChatInitiateData.serverURL;
                /*eGain Chat Entry Point*/
                egainDockChat.EntryPointId = egainChatInitiateData.EntryPointId;
                /*eGain Chat Locale*/
                egainDockChat.Locale = egainChatInitiateData.Locale ? egainChatInitiateData.Locale : 'en-US';
                /*eGain template name*/
                egainDockChat.Template = egainChatInitiateData.Template ? egainChatInitiateData.Template : 'aqua';
                /*Set to true to enable posting attributes to templates*/
                egainDockChat.PostChatAttributes = egainChatInitiateData.PostChatAttributes ? egainChatInitiateData.PostChatAttributes : false;
                /*Set to true to enable Strophe debugging*/
                egainDockChat.Debug = egainChatInitiateData.debug ? egainChatInitiateData.debug : false;
                /*eGain AV Chat Params*/
                /*eGain integration type*/
                if (egainChatInitiateData.IntegrationType) {
                    egainDockChat.IntegrationType = egainChatInitiateData.IntegrationType;
                }
                egainDockChat.VChatParams = egainChatInitiateData.VChatParams;
            }
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            egainVAInitiateData !== null && (egainVAInitiateData = JSON.parse(egainVAInitiateData));
            if (egainVAInitiateData && egainVAInitiateData.VAName) {
                egainDockChat.VAEnabled = true;
                egainDockChat.VATenantToken = egainVAInitiateData.TenantToken ? egainVAInitiateData.TenantToken : "";
                egainDockChat.VAName = egainVAInitiateData.VAName ? egainVAInitiateData.VAName : "";
                egainDockChat.eGainVAApiPath = egainVAInitiateData.eGainVAApiPath ? egainVAInitiateData.eGainVAApiPath : "";
                egainDockChat.VALaunchImagePath = egainVAInitiateData.VALaunchImagePath ? egainVAInitiateData.VALaunchImagePath : "";
                egainDockChat.ShowPreChatOnEscalation = typeof egainVAInitiateData.ShowPreChatOnEscalation !== 'undefined' ? egainVAInitiateData.ShowPreChatOnEscalation : "";
                egainDockChat.VASessionId = (vaSessionId !== null) ? vaSessionId : egainVAInitiateData.VASessionId;
            }
        };

        var _isStorageSupported = function () {
            var test = "eg-chat-test";
            try {
                localStorage.setItem(test, test);
                localStorage.removeItem(test);
                return true;
            } catch (e) {
                console.log('Storage not supported.');
                return false;
            }
        };

        var _isCookieSupported = function () {
            try {
                document.cookie = 'cookietest=1';
                var cookiesEnabled = document.cookie.indexOf('cookietest=') !== -1;
                document.cookie = 'cookietest=1; expires=Thu, 01-Jan-1970 00:00:01 GMT';
                return cookiesEnabled;
            } catch (e) {
                console.log('Cookie not supported.');
                return false;
            }
        };

        var _validateStorage = function () {
            if (!_isStorageSupported() || !_isCookieSupported()) {
                return false;
            } else {
                return true;
            }
        };

        var _resetExistingParams = function () {
            egainDockChat.serverURL = existingEgainDockParams.serverURL;
            /*eGain Chat Entry Point*/
            egainDockChat.EntryPointId = existingEgainDockParams.EntryPointId;
            /*eGain Chat Locale*/
            egainDockChat.Locale = existingEgainDockParams.Locale ? existingEgainDockParams.Locale : 'en-US';
            /*eGain template name*/
            egainDockChat.Template = existingEgainDockParams.Template ? existingEgainDockParams.Template : 'aqua';
            /*Set to true to enable posting attributes to templates*/
            egainDockChat.PostChatAttributes = existingEgainDockParams.PostChatAttributes ? existingEgainDockParams.PostChatAttributes : false;
            /*Set to true to enable Strophe debugging*/
            egainDockChat.Debug = existingEgainDockParams.debug ? existingEgainDockParams.debug : false;
            /*eGain AV Chat Params*/
            /*eGain integration type*/
            if (existingEgainDockParams.IntegrationType) {
                egainDockChat.IntegrationType = existingEgainDockParams.IntegrationType;
            }
            egainDockChat.VChatParams = existingEgainDockParams.VChatParams;
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            egainDockChat.VAEnabled = existingEgainDockParams.VAEnabled;
            egainDockChat.VATenantToken = existingEgainDockParams.VATenantToken || "";
            egainDockChat.VAName = existingEgainDockParams.VAName ? existingEgainDockParams.VAName : "";
            egainDockChat.eGainVAApiPath = existingEgainDockParams.eGainVAApiPath ? existingEgainDockParams.eGainVAApiPath : "";
            egainDockChat.VALaunchImagePath = existingEgainDockParams.VALaunchImagePath ? existingEgainDockParams.VALaunchImagePath : "";
            egainDockChat.ShowPreChatOnEscalation = typeof existingEgainDockParams.ShowPreChatOnEscalation !== 'undefined' ? existingEgainDockParams.ShowPreChatOnEscalation : "";
            egainDockChat.VASessionId = (vaSessionId !== null) ? vaSessionId : existingEgainDockParams.VASessionId;

            if (existingEgainDockParams && Object.keys(existingEgainDockParams).length) {
                storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockChat.EntryPointId, "Locale": egainDockChat.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockChat.PostChatAttributes, "serverURL": egainDockChat.serverURL, "debug": egainDockChat.Debug, "VChatParams": egainDockChat.VChatParams, "IntegrationType": egainDockChat.IntegrationType }));
                storageUtil.setValue("egVAInitiateData", JSON.stringify({ "VAName": egainDockChat.VAName, "VAEnabled": egainDockChat.VAEnabled, "Template": _getTemplateName(), "TenantToken": egainDockChat.VATenantToken, "eGainVAApiPath": egainDockChat.eGainVAApiPath, "VALaunchImagePath": egainDockChat.VALaunchImagePath, "ShowPreChatOnEscalation": egainDockChat.ShowPreChatOnEscalation, "serverURL": egainDockChat.serverURL, "VASessionId": "" }), "sessionStorage");
            }
        };

        var _getChatUrl = function () {
            removeTrailingSlashFromServerURL();
            /*eGain Chat Entry Point*/
            egainDockChat.EntryPointId = egainDockChat.EntryPointId;
            /*eGain Chat Locale*/
            egainDockChat.Locale = egainDockChat.Locale ? egainDockChat.Locale : 'en-US';
            /*eGain template name*/
            egainDockChat.Template = _getTemplateName();
            /*Set to true to enable posting attributes to templates*/
            egainDockChat.PostChatAttributes = egainDockChat.PostChatAttributes ? egainDockChat.PostChatAttributes : false;
            /*Set to true to enable Strophe debugging*/
            egainDockChat.Debug = egainDockChat.Debug ? egainDockChat.Debug : false;
            /*eGain AV Chat Params*/
            egainDockChat.VChatParams = ("string" === typeof egainDockChat.VChatParams) ? egainDockChat.VChatParams : "";
            egainDockChat.IntegratedEntryPoint = egainDockChat.IntegratedEntryPoint;
            var egSessionId = _getChatSessionId();
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");

            if (egSessionId !== null || vaSessionId !== null) {
                _setParamsForExistingChat();
            }

            var vaChatEntryPointId = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
            if (vaChatEntryPointId === null || isNaN(vaChatEntryPointId)) {
                vaChatEntryPointId = '';
            }

            var vaChatServerURL = storageUtil.getValue("vaChatServerURL", "sessionStorage");
            if (vaChatServerURL === null) {
                vaChatServerURL = '';
            }

            var vaLastAvatar = storageUtil.getValue("vaLastAvatar", "sessionStorage");
            if (vaLastAvatar === null) {
                vaLastAvatar = '';
            }

            egainDockChat.url = egainDockChat.serverURL + "/templates/chat/" + egainDockChat.Template + "/" + HTML_FILE_NAME + "?entryPointId=" + egainDockChat.EntryPointId;
            egainDockChat.url += "&locale=" + egainDockChat.Locale;
            egainDockChat.url += "&postChatAttributes=" + egainDockChat.PostChatAttributes;
            egainDockChat.url += '&templateName=' + egainDockChat.Template + '&ver=v11';
            egainDockChat.url += egainDockChat.VChatParams;
            if (egainDockChat.PreferredAgentId) {
                egainDockChat.url += '&eglvpreferredagent=' + egainDockChat.PreferredAgentId;
            }
            if (egainDockChat.PreferredAgentName) {
                egainDockChat.url += '&eglvpreferredusername=' + egainDockChat.PreferredAgentName;
            }
            if (isEgXsMode) {
                var xsParamsForTemplate = getUrlParameter("xsParamsForTemplate");
                if (xsParamsForTemplate && "string" === typeof xsParamsForTemplate) {
                    xsParamsForTemplate = xsParamsForTemplate.split(",");
                    xsParamsForTemplate.forEach(function (param) {
                        if (param && "string" === typeof param) {
                            param = param.trim();
                            var value = getUrlParameter(param);
                            if ("string" === typeof value) {
                                egainDockChat.url += "&" + param + "=" + encodeURIComponent(value);
                            }
                        }
                    });
                }
            }

            if (egainDockChat.VHDetails && egainDockChat.VHDetails.refererName) {
                egainDockChat.url += '&eglvrefname=' + egainDockChat.VHDetails.refererName;
            }
            if (egainDockChat.VHDetails && egainDockChat.VHDetails.eglvcaseid) {
                egainDockChat.url += '&' + egainDockChat.VHDetails.eglvcaseid;
            }
            if (egainDockChat.VHDetails && egainDockChat.VHDetails.vhtIds) {
                egainDockChat.url += '&' + egainDockChat.VHDetails.vhtIds;
            }

            if (egainDockChat.VAEnabled === true) {
                egainDockChat.url += '&VAEnabled=true' + '&vaChatEntryPointId=' + vaChatEntryPointId + '&vaChatServerURL=' + vaChatServerURL + "&VATenantAccId=" + egainDockChat.VATenantToken;
                egainDockChat.url += "&VAName=" + egainDockChat.VAName;
                if (egainDockChat.eGainVAApiPath) {
                    egainDockChat.url += "&eGainVAApiPath=" + encodeURIComponent(egainDockChat.eGainVAApiPath);
                }
                if (egainDockChat.VALaunchImagePath) {
                    egainDockChat.url += "&VALaunchImagePath=" + egainDockChat.VALaunchImagePath;
                }
                if (typeof egainDockChat.ShowPreChatOnEscalation !== 'undefined') {
                    egainDockChat.url += "&ShowPreChatOnEscalation=" + egainDockChat.ShowPreChatOnEscalation;
                }
                egainDockChat.url += "&serverURL=" + egainDockChat.serverURL + "&vaLastAvatar=" + vaLastAvatar.trim();
            }

            if (egainDockChat.Debug) {
                egainDockChat.url += '&debug=true';
            }
            if (egainDockChat.providerId) {
                egainDockChat.url += '&providerId=' + egainDockChat.providerId;
            }

            /* EGS-40432: Adding hostname information to URL which will be used for IIS url rewrite */
            var urlString = window.location.protocol + "//" + window.location.host;
            egainDockChat.url += "&wsname=" + (isValidURL(urlString) ? urlString : "");

            if (egSessionId !== null || vaSessionId !== null) {
                egainDockChat.url += _addChatSessionDataToUrl(egainDockChat.url);
            }
            /*
             * AV chat data
             */
            egainDockChat.url = _deleteAVChatData(egainDockChat.url);
            egainDockChat.url = _deleteKeyValuePairFromURL(egainDockChat.url, "parentLost");
            /*
             * X-egain-session
             */
            egainDockChat.url = _deleteXEgainSessionID(egainDockChat.url);
            egainDockChat.url += _addXEgainSessionID();
            egainDockChat.url += _addAVChatData();
            egainDockChat.url += "&parentLost=" + _parentLostWhileChatInProgressInPopout();
            if (egainDockChat.IntegratedEntryPoint == "true")
                egainDockChat.url += "&subActivity=Chat";
            if (typeof egainDockChat.IsChatLaunched !== 'undefined' && true === egainDockChat.IsChatLaunched) {
                egainDockChat.url += "&chatLaunched=true";
                delete egainDockChat.IsChatLaunched;
            }

            if (egainDockChat.VHDetails && egainDockChat.VHDetails.refererurl && (egainDockChat.url + egainDockChat.VHDetails.refererurl).length <= 2000) {
                egainDockChat.url += '&referer=' + egainDockChat.VHDetails.refererurl;
            }
            if (egainDockChat.IntegrationType) {
                egainDockChat.url += "&" + INTEGRATION_TYPE_PARAM + "=" + egainDockChat.IntegrationType.toLocaleLowerCase('en-US');
            }
            egainDockChat.url = egainDockChat.url + '&useCustomButton=' + egainDockChat.UseCustomButton;
            egainDockChat.url = egainDockChat.url + '&storage=' + _validateStorage();
            return egainDockChat.url;

        };

        var _updateSessionDataInUrl = function (url, message) {
            if (url.indexOf("VAEnabled=true") !== -1) {
                url = _addVASessionDataToUrl(url);
                if (message.Value === "REMOVE_VA_PARAMS") {
                    var vaParamArray = ["vaChatEntryPointId", "vaChatServerURL", "VATenantAccId",
                        "VAName", "eGainVAApiPath", "ShowPreChatOnEscalation", "vaLastAvatar",
                        "VASessionId", "VAActive"];
                    for (var i = 0; i < vaParamArray.length; i++) {
                        url = _deleteKeyValuePairFromURL(url, vaParamArray[i]);
                    }
                    url = _deleteKeyValuePairFromURL(url, "VASessionId");
                    url = _deleteKeyValuePairFromURL(url, "VAActive");
                }
            }
            if (_getChatSessionId() === null) {
                return url;
            } else {
                /* Chat has started but window is not navigated so chat session id and last request id are not present in URL */
                if (url.indexOf("&egSessionId") < 0 && url.indexOf("&egLastRequestId") < 0) {
                    url += _addChatSessionDataToUrl(url, message);
                } else {
                    /* If chat ids are present in URL, we need to update last request ID */
                    var lastRequestIdStr = url.substring(url.indexOf("&egLastRequestId=") + 17, url.indexOf("&", url.indexOf("&egLastRequestId=") + 16));
                    url = url.replace("&egLastRequestId=" + lastRequestIdStr, "&egLastRequestId=" + storageUtil.getValue("EgainLastRequestId"));
                    /*
                     * EGS-38135:
                     * Update the session Id as it may be expired when the launch button was launched
                     */
                    var egSessionId = _getChatSessionId();
                    /* EGS-44262 : egSessionId will not be passed in iframe URL and would be read from localstorage instead */
                    var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
                    if (egSessionId && !egFetchFromStorage) {
                        url = _deleteKeyValuePairFromURL(url, "egSessionId");
                        url += "&egSessionId=" + encodeURIComponent(egSessionId);
                    }
                }
                return url;
            }
        };

        var _deleteKeyValuePairFromURL = function (url, name) {
            if (url && name) {
                var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
                url = url.replace(regex, "");
            }
            return url;
        };

        var _deleteAVChatData = function (url) {
            return _deleteKeyValuePairFromURL(url, "EGAIN_AV_CHAT_STATE_DATA");
        };

        var _addAVChatData = function () {
            var urlParam = "";
            var avChatDataKey = "EGAIN_AV_CHAT_STATE_DATA";
            var avChatData = storageUtil.getValue(avChatDataKey, "localStorage");
            avChatData = encodeURIComponent(avChatData);
            if (avChatData) {
                urlParam += "&" + avChatDataKey + "=" + avChatData;
            }
            return urlParam;
        };

        var _deleteXEgainSessionID = function (url) {
            return _deleteKeyValuePairFromURL(url, "egXEgainSession");
        };

        var _addXEgainSessionID = function () {
            var urlParam = "";
            var XEgainSessionIDKey = "egXEgainSession";
            var XEgainSessionID = storageUtil.getValue(XEgainSessionIDKey, "sessionStorage");
            /* EGS-44262 : egXEgainSession will not be passed in iframe URL and would be read from sessionstorage instead */
            var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
            if (XEgainSessionID && !egFetchFromStorage) {
                urlParam += "&" + XEgainSessionIDKey + "=" + encodeURIComponent(XEgainSessionID);
            }
            return urlParam;
        };

        var _addUpdatePopoutOpenedBy = function (url, value) {
            storageUtil.setValue("egPopoutOpenedBy", value, "sessionStorage");
            return _updateQueryStringParameter(url, "popoutOpenedBy", value);
        };

        var _updateQueryStringParameter = function (url, key, value) {
            var re = new RegExp("([?&])" + key + "=.*?(&|$)", "i");
            var separator = url.indexOf('?') !== -1 ? "&" : "?";
            if (url.match(re)) {
                return url.replace(re, '$1' + key + "=" + value + '$2');
            } else {
                return url + separator + key + "=" + value;
            }
        };
        var _addVASessionDataToUrl = function (url) {
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
            if (vaSessionId) {
                url = _updateQueryStringParameter(url, "VASessionId", vaSessionId);
            }
            var vaActive = storageUtil.getValue("vaActive", "sessionStorage");
            url = _updateQueryStringParameter(url, "VAActive", vaActive);
            var vaEscalated = storageUtil.getValue("vaEscalated", "sessionStorage");
            url = _updateQueryStringParameter(url, "VAEscalated", vaEscalated);
            var vaChatEntryPointId = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
            if (vaChatEntryPointId !== null) {
                url = _updateQueryStringParameter(url, "vaChatEntryPointId", vaChatEntryPointId);
            }
            var vaChatServerURL = storageUtil.getValue("vaChatServerURL", "sessionStorage");
            if (vaChatServerURL !== null) {
                url = _updateQueryStringParameter(url, "vaChatServerURL", vaChatServerURL);
            }
            var vaLastAvatar = storageUtil.getValue("vaLastAvatar", "sessionStorage");
            if (vaLastAvatar !== null) {
                url = _updateQueryStringParameter(url, "vaLastAvatar", vaLastAvatar);
            }
            return url;
        };
        var _addChatSessionDataToUrl = function (chaturl, message) {
            var url = "";
            var egLastRequestId = storageUtil.getValue("EgainLastRequestId");
            if (egLastRequestId) {
                url += "&egLastRequestId=" + egLastRequestId;
            }
            var egSessionId = _getChatSessionId();
            /* EGS-44262 : egSessionId will not be passed in iframe URL and would be read from localstorage instead */
            var egFetchFromStorage = "true" === storageUtil.getValue("egFetchFromStorage");
            if (egSessionId && !egFetchFromStorage) {
                url += "&egSessionId=" + encodeURIComponent(egSessionId);
            }
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            if (egChatWindowState) {
                url += "&egChatWindowState=" + egChatWindowState;
            }
            var egBadgeCount = storageUtil.getValue("egBadgeCount");
            if (egBadgeCount) {
                url += "&egBadgeCount=" + egBadgeCount;
            }
            var egOffRecordBtnState = storageUtil.getValue("egOffRecordBtnState");
            if (egOffRecordBtnState) {
                url += "&egOffRecordBtnState=" + egOffRecordBtnState;
            }

            var isChatAttachmentEnabled = storageUtil.getValue("isChatAttachmentEnabled");
            if (isChatAttachmentEnabled) {
                url += "&isChatAttachmentEnabled=" + isChatAttachmentEnabled;
            }

            var egAgentMsg = storageUtil.getValue("egAgentMsg");
            if (egAgentMsg) {
                url += "&egAgentMsg=" + egAgentMsg;
            }
            var egSystemMsg = storageUtil.getValue("egSystemMsg");
            if (egSystemMsg) {
                url += "&egSystemMsg=" + egSystemMsg;
            }

            var egAwaitingEvtDone = storageUtil.getValue("egAwaitingEvtDone", "sessionStorage");
            if (egAwaitingEvtDone) {
                url += "&egAwaitingEvtDone=" + egAwaitingEvtDone;
            }
            var egVAVideoChatReduceURLSize = storageUtil.getValue("egVAVideoChatReduceURLSize", "sessionStorage") === "true";
            if (!egVAVideoChatReduceURLSize || (egVAVideoChatReduceURLSize && ((message && message.Value !== "REMOVE_VA_PARAMS") || !message))) {
                var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
                if (vaSessionId) {
                    url += "&VASessionId=" + vaSessionId;
                }
                var vaActive = storageUtil.getValue("vaActive", "sessionStorage");
                url += "&VAActive=" + vaActive;

                var vaEscalated = storageUtil.getValue("vaEscalated", "sessionStorage");
                url += "&VAEscalated=" + vaEscalated;
            }

            return url;

        };

        var _getIframeClass = function () {
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            if ("true" === egChatWindowState) {
                return minimizedChatClass;
            } else {
                if (true === egainDockChat.UseCustomButton) {
                    var chatWindowClass = egainDockChat.maximizeWindowPosition
                        ? maximizedClass + " eg-maximized-" + egainDockChat.maximizeWindowPosition
                        : maximizedClass + " eg-maximized-right-bottom";
                    return chatWindowClass;
                } else {
                    return "";
                }
            }
        };

        var _createIframe = function (url) {
            var chatIframe = _getChatIframe();
            if (chatIframe === null) {
                egainDockChat.iframe = document.createElement('iframe');
                egainDockChat.iframe.id = 'egain-chat-iframe';
                //Default title is needed for backward compatibility.
                egainDockChat.iframe.title = "Chat";
                egainDockChat.iframe.setAttribute('tabindex', '-1'); // Exclude from tab order to avoid "Entering Chat frame" accessibility overlay
                /* Create Wrapper for egainDockChatIframe */
                egainDockChat.iframeWrapper = document.createElement('div');
                egainDockChat.iframeWrapper.id = 'egain-chat-wrapper';

                var className = _getIframeClass();
                egainDockChat.iframeWrapper.setAttribute('class', className);
                egainDockChat.iframeWrapper.style.position = "fixed";
                if (maximizedClass === className) {
                    addStylesForMaximized();
                }

                egainDockChat.iframeWrapper.appendChild(egainDockChat.iframe);


                document.body.appendChild(egainDockChat.iframeWrapper);

                if (2000 < url.length) {
                    console.error("The URL length is more than 2000 characters. The browser may throw 404 error for URL greater than 2083.");
                }

                /*
                 * The source of the iFrame should be added after the iFrame element is appended to the document
                 * Else it will create an issue in the IE browser.
                 */
                egainDockChat.iframe.src = url;

                /*
                 * Following fix (mouseover and mouseout eventListeners) instead of :hover state was done
                 * since :hover states do not work on IE/Edge browser for iFrames
                 * The hover class should be applied immediately and hence there should be no timeout
                 */
                var chatWrapper = document.getElementById("egain-chat-wrapper"), isPointerInsideWrapper = false, launchBtnTimeout = null;
                chatWrapper.addEventListener('mouseover', function () {
                    isPointerInsideWrapper = true;
                    document.getElementById("egain-chat-wrapper").classList.add(hoverClass);
                });

                /*
                 * The timeout set (1000 ms) should be more than the total of duration and delay used in launch and maximise buttons
                 * at present it is set to .5s
                 */
                chatWrapper.addEventListener('mouseout', function () {
                    isPointerInsideWrapper = false;
                    launchBtnTimeout = setTimeout(function () {
                        if (!isPointerInsideWrapper) {
                            document.getElementById("egain-chat-wrapper").classList.remove(hoverClass);
                        }
                    }, 1000);
                });
            }
        };

        var _loadIframeForChat = function () {
            var chatIframe = _getChatIframe();
            if (chatIframe === null) {
                /* EGS-39950: Enable tracker calls for Onetag on click of custom button  */
                if (typeof egainDockChat.IsChatLaunched !== 'undefined' && true === egainDockChat.IsChatLaunched) {
                    _enableTrackerCalls();
                }

                egainDockChat.url = _getChatUrl() + "&docked=true";
                _addIframeCSS();
                _addEventListeners();
                egainDockChatDomain = _getDomain(egainDockChat.serverURL);
                _createIframe(egainDockChat.url);
            }
        };

        var _addIframeCSS = function () {
            var isCSSAdded = false;
            try {
                /* Check if CSS is already added */
                var templateName = _getTemplateName();
                templateName = templateName ? templateName.toLowerCase() : templateName;
                var cssLink = egainDockChat.serverURL + "/templates/chat/" + templateName + "/css/iframe-style.css";
                var ss = document.styleSheets;
                for (var i = 0; i < ss.length; i++) {
                    if (ss[i].href === cssLink)
                        return;
                }
                var headRef = document.getElementsByTagName("head")[0];
                el = document.createElement('link');
                el.type = "text/css";
                el.rel = "stylesheet";
                el.href = cssLink;
                headRef.appendChild(el);
                isCSSAdded = true;
                if (isCSSAdded) {
                }
            } catch (e) {

            }
        };

        var _getDomain = function (serverURL) {
            var domainResult = domainRegex.exec(serverURL);
            return (domainResult !== null) ? domainResult[0] : window.location.origin;
        };

        var _getRootFromBannerUrl = function (url) {
            var root = "";
            try {
                if (typeof url === 'undefined')
                    root = "";
                else {
                    var startIndex = url.indexOf(':');
                    if (startIndex < 0)
                        startIndex = 0;

                    var endIndex = url.indexOf('/', startIndex + 3);

                    /* getting context path*/
                    root = url.substring(0, url.indexOf("/", endIndex + 1));

                }
            } catch (e) {
                console.log("Error in getting root path");
            }
            return root;
        };

        var _getTemplateNameFromBannerUrl = function (url) {
            var templateName = "";
            try {
                if (typeof url === 'undefined') {
                    templateName = "";
                } else {
                    if (url.indexOf(HTML_FILE_NAME) > 0) {
                        var templateUrl = url.substring(0, url.indexOf("/" + HTML_FILE_NAME));
                        templateName = templateUrl.substring(templateUrl.lastIndexOf('/') + 1);
                    }
                }
            } catch (e) {
                console.log("Error in getting Template name");
            }
            return templateName.toLowerCase();
        };

        var _getParameterFromURL = function (url, paramname) {
            paramname = paramname.replace(/[\[]/, '\\\[').replace(/[\]]/, '\\\]');
            var results = new RegExp('[\\?&]' + paramname + '=([^&#]*)')
                .exec(url);
            return results ? results[1] : null;
        };

        var _mapStorageType = function (storage) {
            var mappedStorage = "localStorage";
            switch (storage) {
                case "session":
                    {
                        mappedStorage = "sessionStorage";
                        break;
                    }
                case "cookie":
                    {
                        mappedStorage = "cookie";
                        break;
                    }
            }
            return mappedStorage;
        };

        var _setDataInBrowserStorage = function (data) {
            /* If multiple data need to be set, they should be sent as key,value pair */
            var mappedStorage = _mapStorageType(data.StorageType);
            if (typeof data.Value === 'object') {
                storageUtil.setValues(data.Value, mappedStorage, data.IsConfidential);
            } else {
                /* For single data */
                var tempData = (typeof data.Value !== 'string') ? JSON.stringify(data.Value) : data.Value;
                storageUtil.setValue(data.Key, tempData, mappedStorage, data.IsConfidential);
            }
        };

        var _removeDataFromBrowserStorage = function (data) {
            /* If multiple data need to be removed, they should be sent as array */
            var mappedStorage = _mapStorageType(data.StorageType);
            if (Array.isArray(data.Key)) {
                storageUtil.deleteValues(data.Key, mappedStorage, data.IsConfidential);
            } else {
                /* For single data */
                storageUtil.deleteValue(data.Key, mappedStorage, data.IsConfidential);
            }
        };

        var checkMobile = function () {
            var check = false;
            (function (a) {
                if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0, 4)))
                    check = true;
            })(navigator.userAgent || navigator.vendor || window.opera);
            return check;
        };

        /* EGS-39950: Enable tracker calls for Onetag */
        var _enableTrackerCalls = function () {
            var EG_CALL_Q = window.EG_CALL_Q || [];
            EG_CALL_Q.push(["enableTracker", true]);
        };

        var popoutWindow;
        var _eventListenerForPopout = function (event) {
            if (event && event.data && "string" === typeof event.data) {
                if (typeof egainDockChatDomain === "undefined") {
                    var egainChatInitiateData = storageUtil.getValue("egChatInitiateData");
                    egainChatInitiateData = JSON.parse(egainChatInitiateData);
                    egainDockChat.serverURL = egainChatInitiateData.serverURL;
                    egainDockChatDomain = _getDomain(egainDockChat.serverURL);
                }
                try {
                    var message = JSON.parse(event.data);
                    storageUtil.deleteValue("egIsChatLaunched", "sessionStorage");
                    if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.Caller.indexOf("EGLV_DOCK") !== -1) {
                        if (!popoutWindow && event.source && message.Key !== 'dockedChatLoaded') {
                            popoutWindow = event.source;
                        }
                        switch (message.Method) {
                            case 'SET':
                                var timer;
                                _setDataInBrowserStorage(message);
                                if (message.Key === "egPopoutWindow" && message.Value === "true") {
                                    clearInterval(timer);
                                    deleteChatIframe();
                                }
                                if ((message.Key === "egPopoutWindow" || message.Key === "egPopoutWindowFeatures") && message.Value === "false") {
                                    var loadDockChatWhenPoppedOutClosed = function () {
                                        popoutWindow = null;
                                        window.removeEventListener("message", _eventListenerForPopout);
                                        if (egainDockChat.isChatInitPage && !egainDockChat.UseCustomButton) {
                                            var chatWrapper = _getChatIframe();
                                            var chatWrapperStyle = chatWrapper ? window.getComputedStyle(chatWrapper) : null;
                                            if ((chatWrapper && chatWrapperStyle && chatWrapperStyle.display === 'none') || !chatWrapper) {
                                                egainDockChat.IsChatLaunched = false;
                                                deleteChatIframe();
                                                _loadIframeForChat();
                                            }
                                        }
                                    };
                                    if (message.relayInfo) {
                                        if (true === message.relayInfo.popoutClosed) {
                                            loadDockChatWhenPoppedOutClosed();
                                        }
                                    } else {
                                        var popoutOpenedBy = storageUtil.getValue("egPopoutOpenedBy", "sessionStorage");
                                        if ("egainiframe" !== popoutOpenedBy || true !== _sendPostMessageToRelayFrame(message)) {
                                            var timer = null;
                                            function _checkIfPopoutOpen() {
                                                if (!popoutWindow || popoutWindow.closed) {
                                                    loadDockChatWhenPoppedOutClosed();
                                                    clearInterval(timer);
                                                }
                                            }
                                            if (isChatRelayIframeEnabled()) {
                                                timer = setInterval(_checkIfPopoutOpen, 500)
                                            }
                                        }
                                    }
                                    if (egainDockChat.UseCustomButton === true) {
                                        popoutWindow = null;
                                    }
                                }
                                if (message.Key === "cbData" && message.Value && message.Value.cbLocale && window.eGain && window.eGain.cobrowse && window.eGain.cobrowse.setLocale) {
                                    window.eGain.cobrowse.setLocale(message.Value.cbLocale);
                                    if (MultiSubDomainSupport.IsRequired) {
                                        sessionStorage.setItem("cbAutoSessionId", message.Value.cbAutoSessionId);
                                        sessionStorage.setItem("cbAutostart", message.Value.cbAutostart);
                                        sessionStorage.setItem("egActId", message.Value.egActId);
                                        sessionStorage.setItem("cbLocale", message.Value.cbLocale);
                                    }
                                }
                                if (message.Key === "egPopoutWindowTimestamp") {
                                    if (!storageUtil.getValue("egPopoutWindow", "sessionStorage")) {
                                        storageUtil.setValue("egPopoutWindow", "true", "sessionStorage");
                                    }
                                }
                                break;
                            case 'GET':
                                var response = {};
                                if (message.Key === "EgainChatParameter") {
                                    response = {
                                        value: egainDockChat.CustomerContextParameters,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else if (message.Key === "VhtIDs") {
                                    if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                                        var ids = window.EGAINCLOUD.Account.getAllIds();
                                        var vhtIds = { aId: ids.a, sId: ids.s, uId: ids.u };
                                        if (!egainDockChat.VHDetails) {// This is undefined in case of offers
                                            egainDockChat.VHDetails = {};
                                        }
                                        egainDockChat.VHDetails.vhtIds = '&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        response = {
                                            value: vhtIds,
                                            caller: message.Caller,
                                            key: message.Key
                                        };
                                    }
                                } else if (message.Key === "VA_PARAMETERS") {
                                    var vaData = storageUtil.getValue("egVAInitiateData", "sessionStorage");
                                    var vaDataParsed = null;
                                    if (vaData !== null) {
                                        try {
                                            var vaDataParsed = JSON.parse(vaData);
                                            vaDataParsed['VASessionId'] = storageUtil.getValue("vaSessionId", "sessionStorage");
                                            vaDataParsed['vaLastAvatar'] = storageUtil.getValue("vaLastAvatar", "sessionStorage");
                                            vaDataParsed['VAActive'] = storageUtil.getValue("vaActive", "sessionStorage");
                                            vaDataParsed['vaChatEntryPointId'] = storageUtil.getValue("vaChatEntryPointId", "sessionStorage");
                                            vaDataParsed['vaChatServerURL'] = storageUtil.getValue("vaChatServerURL", "sessionStorage");
                                            vaDataParsed['VATenantAccId'] = egainDockChat.VATenantToken;
                                            vaDataParsed['eGainVAApiPath'] = egainDockChat.eGainVAApiPath;
                                            vaDataParsed['VAName'] = egainDockChat.VAName;
                                        } catch (exc) {
                                            vaData = null;
                                        }
                                    }
                                    response = {
                                        value: vaDataParsed,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else {
                                    response = {
                                        value: storageUtil.getValue(message.Key, _mapStorageType(message.StorageType), message.IsConfidential),
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                }
                                // EGS-47211: key property is added to response object
                                event.source.postMessage(JSON.stringify(response), event.origin);
                                break;
                            case 'REMOVE':
                                _removeDataFromBrowserStorage(message);
                                break;
                            case 'GET_COOKIE':
                                var cookieVal = storageUtil.getValue(message.Key, 'cookie', message.IsConfidential);
                                response = {
                                    value: cookieVal,
                                    caller: message.Caller
                                };
                                event.source.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'NOTIFY':
                                if ("COBROWSE_REQUEST" === message.Key) {
                                    /* Handler for cobrowse event */
                                    var cbUrl = message.Value;
                                    if (cbUrl && "string" === typeof cbUrl) {
                                        storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                                        storageUtil.setValue("egChatInProgress", "false");
                                        window.location.href = cbUrl;
                                    } else {
                                        window.eGain.cobrowse.startCobrowse();
                                    }
                                } else if ("COBROWSE_END_REQUEST" === message.Key) {
                                    if ("endsession" === message.Value) {
                                        window.eGainCB.validateAndTerminateCobrowse('endsession');
                                    }
                                }
                                break;
                            case "PAGEPUSH":
                                if (message.Key === 'UrlToPush' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "CONTENTLINK":
                                if (message.Key === 'UrlToOpen' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "SUB_DOMAIN_SUPPORT":
                                /*
                                 * Block for handling sub-domain support config
                                 */
                                {
                                    if ("MultiSubDomainSupportConfig" === message.Key && message.Value) {
                                        MultiSubDomainSupport.setConfigReceivedFromChat(JSON.parse(message.Value));
                                    }
                                    break;
                                }
                            default:
                                break;
                        }
                    }
                } catch (e) {
                }
            }
        };

        /*
         * The function will return true if the chat relay frame approach is enabled
         * At present it is only enabled for IE browser
         * @returns {Boolean}
         */
        var isChatRelayIframeEnabled = function () {
            var enabled = false;
            if (navigator) {
                enabled = 0 <= navigator.userAgent.indexOf("Trident") || 0 <= navigator.userAgent.indexOf("Edge");
            }
            return enabled;
        };

        var _sendPostMessageToRelayFrame = function (message) {
            var sent = false;
            var relayFrame = document.getElementById('egain-chat-relay-frame');
            if (message && true === isChatRelayIframeEnabled()
                && relayFrame && relayFrame.contentWindow && relayFrame.contentWindow.postMessage) {
                relayFrame.contentWindow.postMessage(JSON.stringify(message), egainDockChatDomain);
                sent = true;
            }
            return sent;
        };

        var isEdgeChromium = function () {
            var userAgent = navigator.userAgent;
            return (userAgent.indexOf("Edg") > -1) && (userAgent.indexOf("Edge") === -1);
        };
        var popupWindowWidth = isEdgeChromium() ? "550px" : "450px";

        var windowName = "EG_CHAT_POPOUT";
        var windowFeatures = "top=0,left=0,height=650,width=" + popupWindowWidth + ",resizable=yes,scrollbars=yes,toolbar=no";

        //EGS-69422
        if (storageUtil.getValue("egIsChatLaunched", "sessionStorage") === "true") {
            setTimeout(function () {
                storageUtil.deleteValue("egIsChatLaunched", "sessionStorage");
            }, 10000);
        }

        var _convertDockedToPopup = function (message) {
            message = message || {};
            /*
             * If the relayInfo is Truthy then
             * the eGain Iframe has just replied back to the original message sent to open the popup
             * If required we may use the message.relayInfo.popoutOpened property
             */
            if (!message.relayInfo) {
                var chatIframe = document.getElementById('egain-chat-iframe');
                if (chatIframe) {
                    var url = _updateSessionDataInUrl(chatIframe.src, message);
                    /*
                     * EGS-38135:
                     * No need to pass the parent killed to the poppedout window
                     */
                    url = _deleteKeyValuePairFromURL(url, "parentLost");
                    egainDockChat.url += "&parentLost=" + _parentLostWhileChatInProgressInPopout();
                    /*
                     * AV chat data
                     */
                    url = _deleteAVChatData(url);
                    url += _addAVChatData();
                    /*
                     * X-egain-session
                     */
                    url = _deleteXEgainSessionID(url);
                    url += _addXEgainSessionID();

                    url = _deleteKeyValuePairFromURL(url, "chatLaunched");
                    url = _deleteKeyValuePairFromURL(url, "egChatWindowState");

                    url = url.replace("&docked=true", "");
                    url += "&popout=true";
                    removeStylesForMaximized();
                    /*
                     * EGS-39021:
                     * The egChatInProgress flag should be set to false before popping out
                     * it will make it consistent to the navigation/refresh scenario
                     * when the flag is set to false when the page is getting unloaded
                     */
                    storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                    storageUtil.setValue("egChatInProgress", "false");
                    message.relayInfo = {
                        "url": _addUpdatePopoutOpenedBy(url, "egainiframe"),
                        "windowName": windowName,
                        "windowFeatures": windowFeatures
                    };
                    var messageSent = (message.compatible && true === message.compatible.isRelayImplementedInTemplate) ?
                        _sendPostMessageToRelayFrame(message) : false;
                    if (true !== messageSent) {
                        /*
                         * TODO: If the message is not sent to the chat relay frame then parent has to open the child window
                         * Or we may decide to throw an error back to the user that the popout did not work
                         */
                        popoutWindow = window.open(_addUpdatePopoutOpenedBy(url, "customerpage"), windowName, windowFeatures);
                        var egPopoutWindowAttachCloseHandler = storageUtil.getValue("egPopoutWindowAttachCloseHandler", "sessionStorage");
                        if (egainDockChat.UseCustomButton === true) {
                            storageUtil.setValue("egPopoutWindowOpenTimestamp", Date.now(), "sessionStorage");
                        }

                        //EGS-69422
                        storageUtil.setValue("egIsChatLaunched", "true", "sessionStorage");

                        //EGS-52831
                        if (egPopoutWindowAttachCloseHandler === "true") {
                            setTimeout(function () {
                                popoutCloseHandler(popoutWindow);
                            }, 2000);
                        }
                    }
                    window.addEventListener("message", _eventListenerForPopout);
                    if (popoutWindow) {
                        deleteChatIframe();
                    }
                }
            } else if (true === message.relayInfo.popoutOpened) {
                deleteChatIframe();
            }
        };

        /*
         * EGS-52831
         * 1. For Desktops and MAC PCs: The timestamp updated from template is monitored. If the stored timestamp is older than 2 seconds then
         *    popout window will be considered closed.
         * 2. For mobile devices: This function monitors popout window status. If it is closed then launch button will be loaded.
         *    This approach is implemented for small devices because the approach explained in 1st point will not work on these devices as scripts are 
         *    stopped if window is out of focus for some time.
         */
        var popoutCloseHandler = function (popoutWindow) {
            var timer = null;
            var loadDockChatWhenPoppedOutClosed = function () {
                popoutWindow = null;
                window.removeEventListener("message", _eventListenerForPopout);
                storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                storageUtil.setValue("egPopoutWindow", "false", "sessionStorage");
                if (egainDockChat.isChatInitPage && !egainDockChat.UseCustomButton) {
                    var chatWrapper = _getChatIframe();
                    var chatWrapperStyle = chatWrapper ? window.getComputedStyle(chatWrapper) : null;
                    if ((chatWrapper && chatWrapperStyle && chatWrapperStyle.display === 'none') || !chatWrapper) {
                        egainDockChat.IsChatLaunched = false;
                        deleteChatIframe();
                        _loadIframeForChat();
                    }
                }
            };
            function _checkIfPopoutOpen() {
                isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
                var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                if (!isSmallDevice && egPopoutWindowTimestamp && ((Date.now() - egPopoutWindowTimestamp) >= 2000) && (popoutWindow && popoutWindow.closed)) {
                    loadDockChatWhenPoppedOutClosed();
                    clearInterval(timer);
                } else if (isSmallDevice && popoutWindow && popoutWindow.closed) {
                    loadDockChatWhenPoppedOutClosed();
                    clearInterval(timer);
                }
            }
            timer = setInterval(_checkIfPopoutOpen, 2000)
        };

        if (
            storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage") ||
            storageUtil.getValue("egPopoutWindow", "sessionStorage") === "true" ||
            storageUtil.getValue("egIsChatLaunched", "sessionStorage") === "true"
        ) {
            window.addEventListener("message", _eventListenerForPopout);
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            /*
             * EGS-52831
             * When page is refreshed, the popoutCloseHandler needs to be attached again.
             */
            var egPopoutWindowAttachCloseHandler = storageUtil.getValue("egPopoutWindowAttachCloseHandler", "sessionStorage");
            if (egPopoutWindowAttachCloseHandler === "true") {
                if (isSmallDevice) {
                    var popoutWindow = window.open("", windowName, windowFeatures);
                    popoutCloseHandler(popoutWindow);
                    try {
                        if (popoutWindow && popoutWindow.location && popoutWindow.location.href === "about:blank") {
                            popoutWindow.close();
                        }
                    } catch (ex) {
                        console.log(ex);
                    }
                } else {
                    /* EGS-52831
                     * For IE and Edge, popoutCloseHandler is implemented in chat-relay-frame.js. Hence, we need to  send a message to
                     * relay frame to attach the handler again.
                     */
                    if (isChatRelayIframeEnabled()) {
                        var message = {
                            windowName: windowName,
                            windowFeatures: windowFeatures,
                            Key: "egPopoutWindowFeatures",
                            Method: "SET",
                            Value: "true",
                            Caller: "EGLV_DOCK"
                        };
                        if (!egainDockChatDomain) {
                            egainDockChatDomain = _getDomain(egainDockChat.serverURL);
                        }
                        setTimeout(function () {
                            _sendPostMessageToRelayFrame(message);
                        }, 2000);
                    } else {
                        setTimeout(function () {
                            popoutCloseHandler(popoutWindow);
                        }, 2000);
                    }
                }
            }
        }

        egainDockChat.CustomerContextParameters = egainDockChat.CustomerContextParameters || {};
        /*Method to set customer Parameters*/
        egainDockChat.SetParameter = function (egainAttributeName, attributeValue) {
            egainDockChat.CustomerContextParameters[egainAttributeName] = attributeValue;
        };

        egainDockChat.CustomerAttributes = egainDockChat.CustomerAttributes || {};
        /*Method to set customer Parameters*/
        egainDockChat.SetAttribute = function (attributeName, attributeValue) {
            egainDockChat.CustomerAttributes[attributeName] = attributeValue;
        };


        /*Method to to called when custom chat button is clicked */
        egainDockChat.SetChatLaunched = function () {
            egainDockChat.IsChatLaunched = true;
        };

        egainDockChat.sendCustomMessage = function (message) {
            var sent = false;
            if (_isChatInProgressInSession()) {
                var iFrame = document.getElementById("egain-chat-iframe") ? document.getElementById("egain-chat-iframe").contentWindow : '';
                if (!egainDockChatDomain) {
                    egainDockChatDomain = _getDomain(egainDockChat.serverURL);
                }
                if (iFrame && iFrame.postMessage) {
                    iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
                    sent = true;
                }
            }
            return sent;
        };

        var receiveCustomMessageHandlers = [];
        egainDockChat.notifyForCustomMessage = function (customMessage) {
            for (var item = 0; item < receiveCustomMessageHandlers.length; item++) {
                receiveCustomMessageHandlers[item].call(this, customMessage);
            }
        };

        egainDockChat.subscribeToReceiveCustomMessage = function (fn) {
            receiveCustomMessageHandlers.push(fn);
        }

        egainDockChat.unsubscribeToReceiveCustomMessage = function (fn) {
            receiveCustomMessageHandlers = receiveCustomMessageHandlers.filter(
                function (item) {
                    if (item !== fn) {
                        return item;
                    }
                }
            );
        }


        /*
         * The function determines whether docked chat is already launched or not 
         * if already launched then based on chat window state,it takes the action
         * if not launched or closed then it takes necessary steps so that new chat iframe can be created     * 
         * @returns {Boolean} true if the chat was not launched or closed so that new chat iframe can be created
         * else returns false to indicate chat is already launched     * 
         */

        var checkBeforeCreatingNewChatIframe = function () {
            var egChatWindowState = storageUtil.getValue("egChatWindowState");
            var chatIframe = _getChatIframe();
            var createNewChatIframe = false;
            var iFrame = document.getElementById("egain-chat-iframe") ? document.getElementById("egain-chat-iframe").contentWindow : '';

            if (chatIframe !== null && (!egChatWindowState)) {
                //launch chat button is not clicked  so we can create new chat safely
                deleteChatIframe();
                createNewChatIframe = true;
            } else if (chatIframe !== null && (egChatWindowState === "true") && iFrame) {
                //chat is not started and in minimized so we need to send message to maximize
                var message = {
                    value: '',
                    caller: 'DOCKED_CHAT_LAUNCH',
                    key: 'maximize'
                };
                iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
            } else if (true === _isPopoutOpen() && popoutWindow) {
                if (popoutWindow.closed) {
                    createNewChatIframe = true;
                    //reset pop out open flag
                    storageUtil.setValue("egPopoutWindow", "false", "sessionStorage");
                } else {
                    window.open('', 'EG_CHAT_POPOUT').focus();
                }
            }
            return createNewChatIframe;
        };

        var createChatWindowIfPopoutClosed = function () {
            var egPopoutWindowOpenTimestamp = storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage");
            var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
            var isRelayFrameEnabled = isChatRelayIframeEnabled();
            var egChatWindowState = storageUtil.getValue("egChatWindowState") === "true";
            if (egChatWindowState === true) {
                createChatWindow();
            } else if (popoutWindow && !popoutWindow.closed) {
                if (!isRelayFrameEnabled || (isRelayFrameEnabled && _isPopoutOpen())) {
                    window.open('', 'EG_CHAT_POPOUT').focus();
                } else if (isRelayFrameEnabled) {
                    createChatWindow();
                }
            } else if (egPopoutWindowOpenTimestamp !== null) {
                var timeDiff = Date.now() - egPopoutWindowOpenTimestamp;
                if (timeDiff > 5000) {
                    storageUtil.deleteValue("egPopoutWindowOpenTimestamp", "sessionStorage");
                    var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                    if (
                        (egPopoutWindowTimestamp && ((Date.now() - egPopoutWindowTimestamp) > 2000))
                    ) {
                        createChatWindow();
                    }
                } else {
                    if (egainDockChat.ShowPopoutInProgressMsg && typeof egainDockChat.ShowPopoutInProgressMsg === 'function') {
                        egainDockChat.ShowPopoutInProgressMsg();
                    } else {
                        console.log("egainDockChat.showPopoutInprogressMsg is undefined");
                    }
                }
            } else {
                var egPopoutWindowTimestamp = storageUtil.getValue("egPopoutWindowTimestamp");
                if ((Date.now() - egPopoutWindowTimestamp) > 2000) {
                    createChatWindow();
                }
            }
        };
        var createChatWindow = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            egainDockChat.isChatInitPage = true;
            var createNewChatIframe = checkBeforeCreatingNewChatIframe();
            if (!_isPopoutOpen() && (isSmallDevice || !_isChatInProgress()) && !_isChatInProgressInSession() && storageUtil.getValue("egIsChatLaunched", "sessionStorage") === null) {
                if (!egainDockChat.EntryPointId) {
                    /* check for VA enabled */
                    if (!egainDockChat.VAName) {
                        console.log();
                        return;
                    }
                }
                egainDockChat.VHDetails = {};
                var refererName = egainDockChat.refererName || "";
                refererName = encodeURIComponent(refererName);
                egainDockChat.VHDetails.refererName = refererName;

                var refererurl = encodeURIComponent(document.location.href);
                var hashIndex = refererurl.lastIndexOf('#');
                if (hashIndex !== -1) {
                    refererurl = refererurl.substring(0, hashIndex);
                }
                egainDockChat.VHDetails.refererurl = refererurl;

                var eglvcaseid = (/eglvcaseid=[0-9]*/gi).exec(window.location.search);
                if (eglvcaseid && eglvcaseid.length && eglvcaseid.length > 0) {
                    egainDockChat.VHDetails.eglvcaseid = eglvcaseid[0];
                }

                var vhtIds = "";
                if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                    var ids = window.EGAINCLOUD.Account.getAllIds();
                    vhtIds = "&aId=" + ids.a + "&sId=" + ids.s + "&uId=" + ids.u;
                    egainDockChat.VHDetails.vhtIds = vhtIds;
                }

                if (!egainDockChat.serverURL) {
                    var src = egainDockChat.getEgainChatUrl();
                    if (src !== "") {
                        egainDockChat.serverURL = src.substring(0, src.indexOf("templates") - 1);
                        //set serverURL in existingEgainDockParams object also from onetag script.
                        existingEgainDockParams.serverURL = egainDockChat.serverURL;
                    }
                }
                if (storageUtil.getValue("egChatInitiateData") === null) {
                    storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockChat.EntryPointId, "Locale": egainDockChat.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockChat.PostChatAttributes, "serverURL": egainDockChat.serverURL, "debug": egainDockChat.Debug, "VChatParams": egainDockChat.VChatParams, "IntegrationType": egainDockChat.IntegrationType }));
                }
                /* VA data */

                if (egainDockChat.VAName) {
                    if (!egainDockChat.VAEnabled) {
                        egainDockChat.VAEnabled = true;
                        //set VAEnabled flag for existingEgainDockParams, as this object is created when VAEnabled is not set in egainDockChat.
                        existingEgainDockParams.VAEnabled = true;
                    }
                    if (!egainDockChat.VATenantToken) {
                        egainDockChat.VATenantToken = window.EG_ACT_ID;
                        //set VATenantToken in existingEgainDockParams object also from onetag script.
                        existingEgainDockParams.VATenantToken = egainDockChat.VATenantToken;
                    }
                    if (!egainDockChat.eGainVAApiPath) {
                        egainDockChat.eGainVAApiPath = "";
                    }
                    if (!egainDockChat.VALaunchImagePath) {
                        egainDockChat.VALaunchImagePath = "";
                    }

                    if (typeof egainDockChat.ShowPreChatOnEscalation === 'undefined') {
                        egainDockChat.ShowPreChatOnEscalation = "";
                    }
                    if (storageUtil.getValue("egVAInitiateData", "sessionStorage") === null) {
                        storageUtil.setValue("egVAInitiateData", JSON.stringify({
                            "VAName": egainDockChat.VAName, "VAEnabled": egainDockChat.VAEnabled, "Template": _getTemplateName(),
                            "TenantToken": egainDockChat.VATenantToken, "eGainVAApiPath": egainDockChat.eGainVAApiPath, "VALaunchImagePath": egainDockChat.VALaunchImagePath, "ShowPreChatOnEscalation": egainDockChat.ShowPreChatOnEscalation, "serverURL": egainDockChat.serverURL, "VASessionId": ""
                        }), "sessionStorage");
                    }
                }
                try {
                    if (egainDockChat.IntegratedEntryPoint == "true")
                        sessionStorage.setItem('isIntegratedDockedChat', "true");
                    else
                        sessionStorage.setItem('isIntegratedDockedChat', "false");
                } catch (e) {
                    console.log('Storage is not supported.');
                }

                _loadIframeForChat();
            } else if (_parentLostWhileChatInProgressInPopout() && createNewChatIframe) {
                _loadIframeForChat();
            }
        }
        /*
         * EGS-38265:
         * Since the function is being called ONLY from the admin script on the OneTagged page,
         * hence it has been updated to load the chat iFrame when _parentLostWhileChatInProgressInPopout() returns true.
         * @returns {undefined}
         */
        egainDockChat.launchChat = function () {
            if (egainDockChat.UseCustomButton === true) {
                createChatWindowIfPopoutClosed();
            } else {
                createChatWindow();
            }
        };

        egainDockChat.getEgainChatUrl = function () {
            var src = "";
            var addOn = document.getElementById("_egainallowdockchat");
            if (addOn && addOn.src) {
                src = addOn.src;
            }
            if (src === "") {
                var scripts = document.getElementsByTagName('SCRIPT');
                for (var i = 0; i < scripts.length; i++) {
                    if (scripts[i].src.replace(/\\/, "/").indexOf("/egain-chat.") !== -1) {
                        src = scripts[i].src;
                    }
                }

            }
            return src;
        };
        egainDockChat.launchProactiveChat = function (bannerUrl, acceptEventData, isBannerOffer) {
            if (typeof egainDockChat !== 'undefined') {
                egainDockChat.serverURL = _getRootFromBannerUrl(bannerUrl);
                /* Setting attributes of egainDockChat object required for chat */
                egainDockChatDomain = _getDomain(egainDockChat.serverURL);
                /*eGain Chat Entry Point*/
                egainDockChat.EntryPointId = _getParameterFromURL(bannerUrl, ENTRY_POINT_PARAM);
                /*eGain Chat Locale*/
                egainDockChat.Locale = _getParameterFromURL(bannerUrl, LOCALE_PARAM);
                /*eGain template name*/
                egainDockChat.Template = _getTemplateNameFromBannerUrl(bannerUrl);
                /*Set to true to enable posting attributes to templates*/
                egainDockChat.PostChatAttributes = _getParameterFromURL(bannerUrl, POST_ATTRIBUTES_PARAM);
                /*Set to true to enable Strophe debugging*/
                egainDockChat.Debug = _getParameterFromURL(bannerUrl, DEBUG_PARAM);
                /*eGain AV Chat Params*/
                egainDockChat.VChatParams = _getParameterFromURL(bannerUrl, "VChatParams");
                egainDockChat.VChatParams = ("string" === typeof egainDockChat.VChatParams) ? egainDockChat.VChatParams : "";

                egainDockChat.VAName = _getParameterFromURL(bannerUrl, 'VAName');
                if (egainDockChat.VAName) {
                    if (!egainDockChat.VAEnabled) {
                        egainDockChat.VAEnabled = true;
                        //set VAEnabled flag for existingEgainDockParams, as this object is created when VAEnabled is not set in egainDockChat.
                        existingEgainDockParams.VAEnabled = true;
                    }
                    egainDockChat.eGainVAApiPath = _getParameterFromURL(bannerUrl, 'eGainVAApiPath');
                    egainDockChat.VALaunchImagePath = _getParameterFromURL(bannerUrl, 'VALaunchImagePath');
                    egainDockChat.ShowPreChatOnEscalation = _getParameterFromURL(bannerUrl, 'ShowPreChatOnEscalation');
                    egainDockChat.VATenantToken = _getParameterFromURL(bannerUrl, 'VATenantToken');
                    if (!egainDockChat.VATenantToken) {
                        egainDockChat.VATenantToken = window.EG_ACT_ID;
                    }
                    //set VATenantToken in existingEgainDockParams object also from onetag script.
                    existingEgainDockParams.VATenantToken = egainDockChat.VATenantToken;
                    if (!egainDockChat.eGainVAApiPath) {
                        egainDockChat.eGainVAApiPath = "";
                    }
                    if (!egainDockChat.VALaunchImagePath) {
                        egainDockChat.VALaunchImagePath = "";
                    }
                    if (typeof egainDockChat.ShowPreChatOnEscalation === 'undefined') {
                        egainDockChat.ShowPreChatOnEscalation = "";
                    }
                    if (storageUtil.getValue("egVAInitiateData", "sessionStorage") === null) {
                        storageUtil.setValue("egVAInitiateData", JSON.stringify({
                            "VAName": egainDockChat.VAName, "VAEnabled": egainDockChat.VAEnabled, "Template": _getTemplateName(),
                            "TenantToken": egainDockChat.VATenantToken, "eGainVAApiPath": egainDockChat.eGainVAApiPath, "VALaunchImagePath": egainDockChat.VALaunchImagePath, "ShowPreChatOnEscalation": egainDockChat.ShowPreChatOnEscalation, "serverURL": egainDockChat.serverURL, "VASessionId": ""
                        }), "sessionStorage");
                    }
                }
                var chatIframe = _getChatIframe();
                var createNewChatIframe = checkBeforeCreatingNewChatIframe();
                if ((chatIframe === null) || createNewChatIframe) {
                    egainDockChat.url = bannerUrl + "&docked=true";
                    _addIframeCSS();
                    _addEventListeners();

                    var acceptEventDataStr = "";
                    if (acceptEventData) {
                        var eventData = JSON.parse(acceptEventData);
                        acceptEventDataStr += "&reason=" + eventData.reason;
                        acceptEventDataStr += "&actionid=" + eventData.bannerid;
                        bannerIdTemp = eventData.bannerid;
                        acceptEventDataStr += "&ruleId=" + eventData.ruleId;
                        acceptEventDataStr += "&interactionId=" + eventData.interactionId;
                        if (true !== isBannerOffer) {
                            acceptEventDataStr += "&proactiveDockedOffer=" + eventData.proactiveDocked;
                        }

                    }
                    egainDockChat.url += acceptEventDataStr;
                    if (storageUtil.getValue("egChatInitiateData") === null) {
                        storageUtil.setValue("egChatInitiateData", JSON.stringify({ "EntryPointId": egainDockChat.EntryPointId, "Locale": egainDockChat.Locale, "Template": _getTemplateName(), "PostChatAttributes": egainDockChat.PostChatAttributes, "serverURL": egainDockChat.serverURL, "debug": egainDockChat.Debug, "VChatParams": egainDockChat.VChatParams, "IntegrationType": egainDockChat.IntegrationType }));
                    }
                    if (egainDockChat.VAEnabled) {
                        egainDockChat.url = egainDockChat.url + "&VAEnabled=true&VATenantAccId=" + egainDockChat.VATenantToken;
                        _addVASessionDataToUrl(egainDockChat.url);
                    }
                    if (isBannerOffer) {
                        egainDockChat.url += "&chatLaunched=true";
                    }

                    /* EGS-43872: Adding hostname information to URL which will be used for IIS url rewrite */
                    var urlString = window.location.protocol + "//" + window.location.host;
                    egainDockChat.url += "&wsname=" + (isValidURL(urlString) ? urlString : "");
                    egainDockChat.url = egainDockChat.url + '&storage=' + _validateStorage();

                    _createIframe(egainDockChat.url);
                    egainDockChat.isChatClosed = false;
                }
            }
        };

        var isValidURL = function (urlString) {
            try {
                var url = new URL(urlString);
                return true;
            } catch (error) {
                return false;
            }
        };

        var resetVAEnabledFlag = function (useInitValue) {
            var isVAEnabled = storageUtil.getValue("VAEnabled", "sessionStorage");
            if (!useInitValue && isVAEnabled !== null) {
                // If page is refreshed, read value from store and VA might have been disabled after esalation
                egainDockChat.VAEnabled = isVAEnabled === 'true' ? true : false;
            } else {
                // if session is removed then use value from original data
                var vaData = storageUtil.getValue("egVAInitiateData", "sessionStorage");
                if (vaData !== null) {
                    vaData = JSON.parse(vaData);
                    if (vaData.VAEnabled)
                        egainDockChat.VAEnabled = vaData.VAEnabled;
                }
            }
        };
        var _readChatStateAfterLoad = function () {
            var loaded = false;
            var dataAfterLoad = _readChatStateFromStorage();
            if (dataAfterLoad
                && "boolean" === typeof dataAfterLoad.isChatInProgress
                && "boolean" === typeof dataAfterLoad.isPoppedOut
                && "boolean" === typeof dataAfterLoad.isChatIframeExist) {
                egChatStateDataBeforeUnloading.sid = dataAfterLoad.sid;
                egChatStateDataBeforeUnloading.isChatInProgress = dataAfterLoad.isChatInProgress;
                egChatStateDataBeforeUnloading.isPoppedOut = dataAfterLoad.isPoppedOut;
                egChatStateDataBeforeUnloading.isChatIframeExist = dataAfterLoad.isChatIframeExist;
                loaded = true;
            }
            return loaded;
        };
        /*
         * EGS-38265:
         * The function determines whether the chat was popped out for the same chat session Id
         * @returns {Boolean} true if the chat was popped out in the previous window
         * and at present the chat frame doesn't exist
         * and the last and present chat session Ids are same
         */
        var _parentLostWhileChatInProgressInPopout = function () {
            var parentLostWhileChatInProgressInPopout = false;
            if (_readChatStateAfterLoad()) {
                /*
                 * EGS-38265:
                 * Do NOT check any session variables
                 * since the launch chat button has to be shown if the chat was in progress and popped out
                 */
                var currentSid = _getChatSessionId();
                var isSidSame = (egChatStateDataBeforeUnloading.sid && egChatStateDataBeforeUnloading.sid === currentSid);
                var chatFrameExist = (null !== _getChatIframe());
                if (true === egChatStateDataBeforeUnloading.isPoppedOut
                    && false === chatFrameExist
                    && true === isSidSame) {
                    parentLostWhileChatInProgressInPopout = true;
                    // retain the flag so that it can be used later in building the iFrame/popped out URLs
                    egChatStateDataBeforeUnloading.parentLostWhileChatInProgressInPopout = parentLostWhileChatInProgressInPopout;
                }
            }
            return parentLostWhileChatInProgressInPopout;
        };
        var loadDockChat = function () {
            var egSessionId = _getChatSessionId();
            var vaSessionId = storageUtil.getValue("vaSessionId", "sessionStorage");
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            var egPopoutWindowOpenTimestamp = storageUtil.getValue("egPopoutWindowOpenTimestamp", "sessionStorage");
            if (egSessionId === null && vaSessionId === null) {
                return;
            } else {
                if (!_isPopoutOpen() && (isSmallDevice || !_isChatInProgress()) && !_isChatInProgressInSession() && egPopoutWindowOpenTimestamp === null) {

                    //removeEventListeners();
                    /* VA parameters */
                    //resetVAEnabledFlag(false);

                    var egIsChatLaunched = storageUtil.getValue("egIsChatLaunched", "sessionStorage");
                    if (egIsChatLaunched === null) {
                        _loadIframeForChat();
                    }
                }
            }
        };

        egainDockChat.stopCobrowseCallback = function (sessionId) {
            var iFrame = null;
            /*
             * EGS-38457:
             * Using popped out window reference to post the message if the chat is popped out.
             */
            if (true === _isPopoutOpen() && popoutWindow) {
                iFrame = popoutWindow;
            } else {
                iFrame = document.getElementById('egain-chat-iframe').contentWindow;
            }
            if (iFrame) {
                var message = {
                    value: sessionId,
                    caller: "EGLV_DOCK_CALLER_COBROWSE_STOP"
                };
                iFrame.postMessage(JSON.stringify(message), egainDockChatDomain);
            }
        };
        var isSmallDevice;

        var removeAllChatWrapperClasses = function (chatWrapper) {
            chatWrapper = chatWrapper || _getChatIframe();
            if (chatWrapper && chatWrapper.classList && "function" === typeof chatWrapper.classList.remove) {
                chatWrapper.classList.remove(minimizedChatClass);
                chatWrapper.classList.remove(minimizedVaClass);
                chatWrapper.classList.remove(maximizedClass);
                chatWrapper.classList.remove(launchChatClass);
                chatWrapper.classList.remove(launchVaClass);
                chatWrapper.classList.remove(launchHoverClass);
                chatWrapper.classList.remove(minimizedButtonPositionClass);
                chatWrapper.classList.remove(maximizedDockWindowPositionClass);
                chatWrapper.classList.remove(launchButtonPositionClass);
                chatWrapper.classList.remove(animationClass);
            }
        };

        var windowMessageListener = function (event) {
            if (event && event.data && "string" === typeof event.data) {
                try {
                    var message = JSON.parse(event.data);
                    isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
                    //EGS-60179 backward compatibility changes
                    if (message.proactiveDocked === '1' && message.bannerid == undefined) {
                        message.bannerid = bannerIdTemp;
                        window.postMessage(JSON.stringify(message), window.location.origin);
                    }
                    if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.Caller && message.Caller.indexOf("EGLV_DOCK") !== -1) {
                        switch (message.Method) {
                            case 'SET':
                                _setDataInBrowserStorage(message);
                                if (message.Key == "cbData" && message.Value && message.Value.cbLocale && window.eGain && window.eGain.cobrowse && window.eGain.cobrowse.setLocale) {
                                    window.eGain.cobrowse.setLocale(message.Value.cbLocale);
                                    if (MultiSubDomainSupport.IsRequired) {
                                        sessionStorage.setItem("cbAutoSessionId", message.Value.cbAutoSessionId);
                                        sessionStorage.setItem("cbAutostart", message.Value.cbAutostart);
                                        sessionStorage.setItem("egActId", message.Value.egActId);
                                        sessionStorage.setItem("cbLocale", message.Value.cbLocale);
                                    }
                                }
                                break;
                            case 'SET_COBROWSE_DATA':
                                storageUtil.setValue(message.Key, message.Value, "sessionStorage");
                                break;
                            case 'GET':
                                var iFrame = document.getElementById('egain-chat-iframe').contentWindow;
                                var response = {};
                                if (message.Key === "EgainChatParameter") {
                                    response = {
                                        value: egainDockChat.CustomerContextParameters,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else if (message.Key === "VhtIDs") {
                                    if (typeof window.EGAINCLOUD !== "undefined" && window.EGAINCLOUD.Account.getAllIds) {
                                        var ids = window.EGAINCLOUD.Account.getAllIds();
                                        var vhtIds = { aId: ids.a, sId: ids.s, uId: ids.u };//'&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        if (!egainDockChat.VHDetails) {// This is undefined in case of docked chat offers
                                            egainDockChat.VHDetails = {};
                                        }
                                        egainDockChat.VHDetails.vhtIds = '&aId=' + ids.a + '&sId=' + ids.s + '&uId=' + ids.u;
                                        response = {
                                            value: vhtIds,
                                            caller: message.Caller,
                                            key: message.Key
                                        };
                                    }
                                } else if (message.Key === "EgainChatAttribute") {
                                    response = {
                                        value: egainDockChat.CustomerAttributes,
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                } else {
                                    response = {
                                        value: storageUtil.getValue(message.Key, _mapStorageType(message.StorageType), message.IsConfidential),
                                        caller: message.Caller,
                                        key: message.Key
                                    };
                                }
                                // EGS-47211: key property is added to response object
                                iFrame.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'GET_COOKIE':
                                var iFrame = document.getElementById('egain-chat-iframe').contentWindow;
                                var cookieVal = storageUtil.getValue(message.Key, 'cookie', message.IsConfidential);
                                response = {
                                    value: cookieVal,
                                    caller: message.Caller
                                };
                                iFrame.postMessage(JSON.stringify(response), egainDockChatDomain);
                                break;
                            case 'REMOVE':
                                _removeDataFromBrowserStorage(message);
                                break;
                            case 'RESET_CHAT':
                                egainDockChat.isChatClosed = true;
                                //resets egainDockChat params to existingEgainDockParams, as egainDockChat gets override in _setParamsForExistingChat().
                                _resetExistingParams();
                                removeStylesForMaximized();
                                removeAllChatWrapperClasses();
                                if (egainDockChat.isChatInitPage && !egainDockChat.UseCustomButton && !(storageUtil.getValue("egDuplicateSession", "sessionStorage") === "true")) {
                                    egainDockChat.IsChatLaunched = false;
                                    document.getElementById('egain-chat-iframe').src = _getChatUrl() + "&docked=true";
                                } else {
                                    deleteChatIframe();
                                }
                                storageUtil.setValue("egIsChatReset", "true", "sessionStorage");   //EGS-73996
                                egainDockChat.UseCustomButton && message.Key === "useCustomButton" && storageUtil.deleteValue("egSessionId");
                                break;
                            case 'RESIZE_WINDOW':
                                var chatWrapper = _getChatIframe();
                                if (chatWrapper) {
                                    /*chatWrapper.style.height = message.Value + 'px';*/
                                    switch (message.Key) {
                                        case "EG_MINIMIZE":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(minimizedChatClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            minimizedButtonPositionClass = "eg-minimized-" + message.Value.position;
                                                            chatWrapper.classList.add(minimizedButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                removeStylesForMaximized();
                                                break;
                                            }
                                        case "EG_MINIMIZE_VA":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(minimizedVaClass);
                                                    chatWrapper.classList.remove("egain-gh-active");
                                                    chatWrapper.classList.remove("egain-gh-collapsed");
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            minimizedButtonPositionClass = "eg-minimized-" + message.Value.position;
                                                            chatWrapper.classList.add(minimizedButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                removeStylesForMaximized();
                                                break;
                                            }
                                        case "EG_MAXIMIZE":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(maximizedClass);
                                                    chatWrapper.classList.remove("egain-gh-active");
                                                    chatWrapper.classList.remove("egain-gh-collapsed");
                                                    var maximizeWindowPos = (egainDockChat.UseCustomButton && egainDockChat.maximizeWindowPosition);
                                                    if (maximizeWindowPos || message.Value) {
                                                        if (maximizeWindowPos || message.Value.position) {
                                                            maximizedDockWindowPositionClass = maximizeWindowPos
                                                                ? "eg-maximized-" + egainDockChat.maximizeWindowPosition
                                                                : "eg-maximized-" + message.Value.position;
                                                            chatWrapper.classList.add(maximizedDockWindowPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                addStylesForMaximized();
                                                break;
                                            }
                                        case "EG_LAUNCH_CHAT":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(launchChatClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            launchButtonPositionClass = "eg-launch-" + message.Value.position;
                                                            chatWrapper.classList.add(launchButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                break;
                                            }
                                        case "EG_LAUNCH_VA":
                                            {
                                                if (chatWrapper.classList) {
                                                    removeAllChatWrapperClasses(chatWrapper);

                                                    chatWrapper.classList.add(launchVaClass);
                                                    if (message.Value) {
                                                        if (message.Value.position) {
                                                            launchButtonPositionClass = "eg-launch-" + message.Value.position;
                                                            chatWrapper.classList.add(launchButtonPositionClass);
                                                        }
                                                        if (true === message.Value.showAnimation) {
                                                            chatWrapper.classList.add(animationClass);
                                                        }
                                                    }
                                                }
                                                break;
                                            }
                                        /*
                                         * Following cases are kept for backwards compatibility
                                         */
                                        case "EG_LAUNCH_HOVER":
                                            {
                                                if (chatWrapper.classList) {
                                                    chatWrapper.classList.add(launchHoverClass);
                                                }
                                                break;
                                            }
                                        case "EG_LAUNCH_HOVER_OUT":
                                            {
                                                if (chatWrapper.classList) {
                                                    chatWrapper.classList.remove(launchHoverClass);
                                                }
                                                break;
                                            }
                                        case "EG_REMOVE_ALL":
                                            {
                                                removeAllChatWrapperClasses(chatWrapper);
                                                break;
                                            }
                                        case "EG_GH_COLLAPSED": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-gh-collapsed");
                                                chatWrapper.classList.remove("egain-gh-active");
                                            }
                                            break;
                                        }
                                        case "EG_GH_ACTIVE": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-gh-active");
                                                chatWrapper.classList.remove("egain-gh-collapsed");
                                            }
                                            break;
                                        }
                                        case "EG_GH_CLOSED": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.remove("egain-gh-active");
                                                chatWrapper.classList.remove("egain-gh-collapsed");
                                            }
                                            break;
                                        }
                                        case "EG_WINDOW_EXPAND": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.add("egain-window-expand");
                                            }
                                            break;
                                        }
                                        case "EG_WINDOW_SHRINK": {
                                            if (chatWrapper.classList) {
                                                chatWrapper.classList.remove("egain-window-expand");
                                            }
                                            break;
                                        }
                                    }
                                }
                                break;
                            case 'NOTIFY':
                                if ("COBROWSE_REQUEST" === message.Key) {
                                    /* Handler for cobrowse event */
                                    var cbUrl = message.Value;
                                    if (cbUrl && "string" === typeof cbUrl) {
                                        storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                                        storageUtil.setValue("egChatInProgress", "false");
                                        window.location.href = cbUrl;
                                    } else {
                                        window.eGain.cobrowse.startCobrowse();
                                    }
                                } else if ("COBROWSE_END_REQUEST" === message.Key) {
                                    if ("endsession" === message.Value) {
                                        window.eGainCB.validateAndTerminateCobrowse('endsession');
                                    }
                                } else if ("EG_ENABLE_TRACKER" === message.Key) {
                                    /* EGS-39950: Enable tracker calls for Onetag on click of chat launch button  */
                                    _enableTrackerCalls();
                                }
                                break;
                            case "PAGEPUSH":
                                if (message.Key === 'UrlToPush' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "CONTENTLINK":
                                if (message.Key === 'UrlToOpen' && message.Value !== null && 0 < message.Value.length) {
                                    window.location.href = message.Value;
                                }
                                break;
                            case "POPOUT":
                                if (message.Key === "POPOUT_START") {
                                    _convertDockedToPopup(message);
                                }
                                break;
                            case "SUB_DOMAIN_SUPPORT":
                                /*
                                 * Block for handling sub-domain support config
                                 */
                                {
                                    if ("MultiSubDomainSupportConfig" === message.Key && message.Value) {
                                        MultiSubDomainSupport.setConfigReceivedFromChat(JSON.parse(message.Value));
                                    }
                                    break;
                                }
                            case "SET_IFRAME_TITLE":
                                {
                                    var chatIframe = document.getElementById('egain-chat-iframe');
                                    if (chatIframe) {
                                        chatIframe.setAttribute('title', message.Value);
                                    }
                                }
                                break;
                            default:
                                break;
                        }
                    } else if (event.origin.toLowerCase() === egainDockChatDomain.toLowerCase() && message.caller && message.caller.indexOf("CUSTOM_BOT") !== -1) {
                        egainDockChat.notifyForCustomMessage(message);
                    }
                } catch (e) {
                }
            }
        };
        var egChatStateDataBeforeUnloading = {
            "isChatInProgress": false,
            "isPoppedOut": false,
            "isChatIframeExist": false,
            "parentLostWhileChatInProgressInPopout": false,
            "sid": ""
        };
        var _saveChatStateInStorage = function () {
            storageUtil.setValue("egChatStateBeforeUnload", JSON.stringify(egChatStateDataBeforeUnloading));
        };
        var _readChatStateFromStorage = function () {
            var savedChatState = storageUtil.getValue("egChatStateBeforeUnload");
            savedChatState = (savedChatState) ? JSON.parse(savedChatState) : null;
            return savedChatState;
        };
        /*
         * EGS-38265:
         * This function saves the chat state in to the local storage
         * to be used in scenarios when the parent page was disconnected when the chat was in progress in a popped out window
         * @returns {Boolean} true if the state was saved successfully
         */
        var _saveChatStateBeforeUnload = function () {
            var saved = false;
            var savedChatState = _readChatStateFromStorage();
            var save = "NEW";
            var currentSid = _getChatSessionId();
            if (savedChatState && savedChatState.sid) {
                if (currentSid) {
                    if (savedChatState.sid === currentSid) {
                        save = "UPDATE";
                    } else {
                        save = "RESET";
                    }
                } else {
                    save = "OLD";
                }
            }
            switch (save) {
                case "OLD":
                    {
                        egChatStateDataBeforeUnloading.sid = savedChatState.sid;
                        egChatStateDataBeforeUnloading.isChatInProgress = savedChatState.isChatInProgress;
                        egChatStateDataBeforeUnloading.isPoppedOut = savedChatState.isPoppedOut;
                        egChatStateDataBeforeUnloading.isChatIframeExist = savedChatState.isChatIframeExist;
                        break;
                    }
                case "UPDATE":
                    {
                        egChatStateDataBeforeUnloading.sid = savedChatState.sid;
                        egChatStateDataBeforeUnloading.isChatInProgress = _isChatInProgress();
                        egChatStateDataBeforeUnloading.isPoppedOut = _isPopoutOpen() || savedChatState.isPoppedOut;
                        egChatStateDataBeforeUnloading.isChatIframeExist = (null !== _getChatIframe());
                        break;
                    }
                case "RESET":
                case "NEW":
                default:
                    {
                        egChatStateDataBeforeUnloading.sid = currentSid;
                        egChatStateDataBeforeUnloading.isChatInProgress = _isChatInProgress();
                        egChatStateDataBeforeUnloading.isPoppedOut = _isPopoutOpen();
                        egChatStateDataBeforeUnloading.isChatIframeExist = (null !== _getChatIframe());
                        break;
                    }
            }
            currentSid && _saveChatStateInStorage();
            saved = true;
            if (!(isSafari || iOS))
                return saved;
        };
        /*
         * EGS-38265:
         * Following should be invoked on window unload everytime
         * and not only when the chat frame exists
         */
        window.addEventListener((iOS || isSafari) ? "pagehide" : "unload", _saveChatStateBeforeUnload);
        // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
        if (isSafari || (android && isChrome))
            window.addEventListener("beforeunload", _saveChatStateBeforeUnload);

        // EGS-48039 fix
        if (iOS) {
            window.addEventListener('pageshow', function (event) {
                if (event.persisted) {
                    deleteChatIframe();
                    loadDockChat();
                }
            });
        }

        var windowUnloadListener = function () {
            var chatIframe = _getChatIframe();
            var isDockedChatInProgress = _isChatInProgress();
            var isDockedChatInProgressInSession = storageUtil.getValue("egChatInProgress", "sessionStorage") === "true";
            // identify and save the state (into local storage) of the chat before unloading
            if (true === isDockedChatInProgressInSession && chatIframe !== null) {
                var isDuplicateSession = ("true" === storageUtil.getValue("egDuplicateSession", "sessionStorage")) ? true : false;
                if (!isDuplicateSession) {
                    storageUtil.setValue("egChatInProgress", "false", "sessionStorage");
                    if (true === isDockedChatInProgress) {
                        storageUtil.setValue("egChatInProgress", "false");
                    }
                } else {
                    storageUtil.deleteValue("egDuplicateSession", "sessionStorage");
                }
            }
        };

        var _addEventListeners = function () {
            /* Listener for Getting and Setting localstorage values */
            window.addEventListener('message', windowMessageListener);
            window.addEventListener((iOS || isSafari) ? "pagehide" : "unload", windowUnloadListener);
            // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
            if (isSafari || (android && isChrome))
                window.addEventListener("beforeunload", windowUnloadListener);
        };
        var removeEventListeners = function () {
            /* Listener for Getting and Setting localstorage values */
            window.removeEventListener('message', windowMessageListener);
            window.removeEventListener((iOS || isSafari) ? "pagehide" : "unload", windowUnloadListener);
            // EGS-69815 - unload event is not getting triggered in android chrome , so using beforeunload event instead.
            if (isSafari || (android && isChrome))
                window.removeEventListener("beforeunload", windowUnloadListener);
        };

        var deleteChatIframe = function () {
            var chatIframe = _getChatIframe();
            removeAllChatWrapperClasses(chatIframe);
            if (chatIframe !== null) {
                chatIframe.parentNode.removeChild(chatIframe);
            }
            removeEventListeners();
        };

        var checkIOSTablet = function () {
            var ua = navigator.userAgent;
            return ua.match(/iPad/);
        };
        var isVisitorIOSTablet = checkIOSTablet() ? true : false;

        var removeStylesForMaximized = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            if (isSmallDevice || isVisitorIOSTablet) {
                document.body.classList.remove("eg-chat-maximized");
            }
        };

        var addStylesForMaximized = function () {
            isSmallDevice = isSmallDevice ? isSmallDevice : checkMobile();
            if (isSmallDevice || isVisitorIOSTablet) {
                document.body.classList.add("eg-chat-maximized");
            }
        };

        // EGS-78008: Chat template not loading when slash is added in server url
        // validateServerURL needs to be called before going into the chat iframe loading flow. 
        // This is to ensure that the serverURL does not contain slash at the end.
        function removeTrailingSlashFromServerURL() {
            if (!egainDockChat || !egainDockChat.serverURL) {
                return;
            }
            var serverUrl = egainDockChat.serverURL;
            if (serverUrl[serverUrl.length - 1] === '/') {
                serverUrl = serverUrl.slice(0, -1);
                egainDockChat.serverURL = serverUrl;
            }
        }
        removeTrailingSlashFromServerURL();

        if (egainDockChat.CallQueue) {
            while (fn = egainDockChat.CallQueue.shift()) {
                if (egainDockChat[fn.name]) {
                    egainDockChat[fn.name].apply(null, fn.args);
                }
            }
        }

        var loadDC = function () {
            if (typeof document.body !== 'undefined' && document.body !== null)
                loadDockChat();
            else
                setTimeout(loadDC, 100);
        };
        window.egainDockChat = egainDockChat;
        loadDC();
        var obj = {
            Value: true,
            Caller: "EGLV_DOCK",
            Key: "dockedChatLoaded"
        };
        window.postMessage(JSON.stringify(obj), window.location.origin);
    }


}(parent.window));