/*
 * Copyright 2026 Pham Thai Thien An
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// Chat client for STOMP/SockJS
(function(){
  const socketEndpoint = '/ws-chat';
  let stompClient = null;

  const wsStatusEl = document.getElementById('wsStatus');
  const chatWindow = document.getElementById('chatWindow');
  const sessionIdInput = document.getElementById('sessionIdInput');
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  const btnNewSession = document.getElementById('btnNewSession');
  const btnCopySession = document.getElementById('btnCopySession');

  function setStatus(text, color){
    wsStatusEl.textContent = text;
    wsStatusEl.style.background = color || '#eef2ff';
  }

  function newSessionId(){
    return 's-' + Math.random().toString(36).slice(2,10);
  }

  function appendMessage(role, text){
    const msg = document.createElement('div');
    msg.className = 'message ' + (role === 'user' ? 'user' : 'bot');
    const bub = document.createElement('div');
    bub.className = 'bubble';
    bub.textContent = text;
    msg.appendChild(bub);
    chatWindow.appendChild(msg);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function connectAndSubscribe(){
    const sock = new SockJS(socketEndpoint);
    stompClient = Stomp.over(sock);
    // disable debug logs
    stompClient.debug = function(){};

    stompClient.connect({}, function(frame){
      setStatus('connected','#d1fae5');
      subscribeToSession();
    }, function(err){
      setStatus('disconnected','#f8d7da');
      console.error('STOMP connect error',err);
    });
  }

  function subscribeToSession(){
    const sid = sessionIdInput.value || '';
    if(!sid) return;
    const topic = '/topic/chat/' + sid;
    stompClient.subscribe(topic, function(message){
      try{
        const payload = JSON.parse(message.body);
        // payload: {type, content}
        if(payload.type === 'SEARCHING'){
          appendMessage('bot', 'Searching...');
        } else if(payload.type === 'ANSWER'){
          appendMessage('bot', payload.content);
        } else if(payload.type === 'ERROR'){
          appendMessage('bot', 'Error: ' + payload.content);
        } else {
          appendMessage('bot', JSON.stringify(payload));
        }
      }catch(e){
        appendMessage('bot', message.body);
      }
    });
  }

  function sendMessage(){
    const text = messageInput.value && messageInput.value.trim();
    if(!text) return;
    const sid = sessionIdInput.value || '';
    if(!sid){
      alert('Please create a session id first');
      return;
    }
    const payload = {message: text, sessionId: sid};
    stompClient.send('/app/search.ask', {}, JSON.stringify(payload));
    appendMessage('user', text);
    messageInput.value = '';
  }

  // init
  if(!sessionIdInput.value) sessionIdInput.value = newSessionId();
  connectAndSubscribe();

  sendBtn.addEventListener('click', function(){
    if(!stompClient || !stompClient.connected) {
      alert('Not connected yet. Please wait.');
      return;
    }
    sendMessage();
  });

  messageInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      sendBtn.click();
    }
  });

  btnNewSession.addEventListener('click', function(){
    const sid = newSessionId();
    sessionIdInput.value = sid;
    // re-subscribe by reconnecting to ensure topic subscription is for latest id
    if(stompClient && stompClient.connected){
      try{ stompClient.disconnect(); }catch(e){}
    }
    connectAndSubscribe();
    appendMessage('bot','New session: ' + sid);
  });

  btnCopySession.addEventListener('click', function(){
    const sid = sessionIdInput.value || '';
    if(!sid) return;
    navigator.clipboard?.writeText(sid).then(()=>{
      btnCopySession.textContent = 'Copied';
      setTimeout(()=> btnCopySession.textContent = 'Copy', 1000);
    });
  });

})();

