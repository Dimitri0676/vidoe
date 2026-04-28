const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const startBtn = document.getElementById('startBtn');
const callBtn = document.getElementById('callBtn');
const hangupBtn = document.getElementById('hangupBtn');
const localOffer = document.getElementById('localOffer');
const remoteOffer = document.getElementById('remoteOffer');
const copyOfferBtn = document.getElementById('copyOfferBtn');
const pasteOfferBtn = document.getElementById('pasteOfferBtn');
const sendAnswerBtn = document.getElementById('sendAnswerBtn');

let localStream;
let peerConnection;

const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

startBtn.addEventListener('click', async () => {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
        startBtn.disabled = true;
        callBtn.disabled = false;
    } catch (error) {
        console.error('Error accessing media devices:', error);
        alert('لا يمكن الوصول إلى الكاميرا أو الميكروفون');
    }
});

callBtn.addEventListener('click', async () => {
    peerConnection = new RTCPeerConnection(configuration);
    
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });
    
    peerConnection.ontrack = (event) => {
        remoteVideo.srcObject = event.streams[0];
    };
    
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            localOffer.value = JSON.stringify(peerConnection.localDescription);
        }
    };
    
    try {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        localOffer.value = JSON.stringify(offer);
    } catch (error) {
        console.error('Error creating offer:', error);
    }
    
    callBtn.disabled = true;
    hangupBtn.disabled = false;
    copyOfferBtn.disabled = false;
    pasteOfferBtn.disabled = false;
    sendAnswerBtn.disabled = false;
});

copyOfferBtn.addEventListener('click', () => {
    localOffer.select();
    document.execCommand('copy');
    alert('تم نسخ العرض');
});

pasteOfferBtn.addEventListener('click', async () => {
    try {
        const offer = JSON.parse(remoteOffer.value);
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        localOffer.value = JSON.stringify(answer);
    } catch (error) {
        console.error('Error setting remote description:', error);
        alert('خطأ في العرض المُلصق');
    }
});

sendAnswerBtn.addEventListener('click', async () => {
    try {
        const answer = JSON.parse(remoteOffer.value);
        await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
        console.error('Error setting remote answer:', error);
        alert('خطأ في الإجابة المُلصقة');
    }
});

hangupBtn.addEventListener('click', () => {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
    localVideo.srcObject = null;
    remoteVideo.srcObject = null;
    startBtn.disabled = false;
    callBtn.disabled = true;
    hangupBtn.disabled = true;
    copyOfferBtn.disabled = true;
    pasteOfferBtn.disabled = true;
    sendAnswerBtn.disabled = true;
    localOffer.value = '';
    remoteOffer.value = '';
});

callBtn.disabled = true;
hangupBtn.disabled = true;
copyOfferBtn.disabled = true;
pasteOfferBtn.disabled = true;
sendAnswerBtn.disabled = true;