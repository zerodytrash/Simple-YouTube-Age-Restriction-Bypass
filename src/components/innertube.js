import {
    createDeepCopy,
    getCapturedPoToken,
    getVisitorData,
    getYtcfgValue,
    GOOGLE_AUTH_HEADER_NAMES,
    isUserLoggedIn,
    nativeJSONParse,
} from '../utils.js';

const CLIENT_NAME_IDS = {
    WEB: '1',
    MWEB: '2',
    IOS: '5',
    TVHTML5: '7',
    ANDROID_VR: '28',
    WEB_EMBEDDED_PLAYER: '56',
    WEB_CREATOR: '62',
    TVHTML5_SIMPLY_EMBEDDED_PLAYER: '85',
};

const getPlayer = sendInnertubeRequest.bind(null, 'v1/player');
const getNext = sendInnertubeRequest.bind(null, 'v1/next');

function sendInnertubeRequest(endpoint, payload, useAuth, usePoToken) {
    const requestPayload = createDeepCopy(payload);
    const client = requestPayload.context?.client;
    const visitorData = getVisitorData();

    if (client && !client.visitorData && visitorData) {
        client.visitorData = visitorData;
    }

    if (usePoToken && !requestPayload.serviceIntegrityDimensions?.poToken) {
        const poToken = getCapturedPoToken();
        if (poToken) {
            requestPayload.serviceIntegrityDimensions = {
                ...requestPayload.serviceIntegrityDimensions,
                poToken,
            };
        }
    }

    const xmlhttp = new XMLHttpRequest();
    xmlhttp.open('POST', `/youtubei/${endpoint}?key=${getYtcfgValue('INNERTUBE_API_KEY')}&prettyPrint=false`, false);
    xmlhttp.setRequestHeader('Content-Type', 'application/json');

    const clientId = CLIENT_NAME_IDS[client?.clientName];
    if (clientId) {
        xmlhttp.setRequestHeader('X-YouTube-Client-Name', clientId);
    }
    if (client?.clientVersion) {
        xmlhttp.setRequestHeader('X-YouTube-Client-Version', client.clientVersion);
    }
    if (visitorData) {
        xmlhttp.setRequestHeader('X-Goog-Visitor-Id', visitorData);
    }

    if (useAuth && isUserLoggedIn()) {
        xmlhttp.withCredentials = true;
        GOOGLE_AUTH_HEADER_NAMES.forEach((headerName) => {
            const value = localStorage.getItem('SYARB_' + headerName);
            if (value) {
                xmlhttp.setRequestHeader(headerName, nativeJSONParse(value));
            }
        });
    }

    xmlhttp.send(JSON.stringify(requestPayload));
    return nativeJSONParse(xmlhttp.responseText);
}

export default {
    getPlayer,
    getNext,
};
