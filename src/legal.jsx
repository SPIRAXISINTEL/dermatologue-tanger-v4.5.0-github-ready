import './readers-v074.js';
import '../shared/brand-v073.css';
import {initPracticalTabs} from './practical-tabs.js';
import {initFlowBackground} from './deferred-flow.js';
import {initServicePopups} from './service-popups.js';
import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import SiteHeader from './SiteHeader.jsx';
import './styles.css';
const lang=document.documentElement.lang.startsWith('ar')?'ar':'fr';
const legalPage=location.pathname.replace(/^\/ar\//,'/').replace(/^\//,'').replace(/\.html$/,'');
hydrateRoot(document.getElementById('legal-menu'),<SiteHeader lang={lang} legalPage={legalPage} alternateTitle={document.getElementById('legal-menu').dataset.alternateTitle||''}/>);

initServicePopups();

initFlowBackground();

initPracticalTabs();

import {initAnalyticsConsent} from './analytics-consent.js';
initAnalyticsConsent();
