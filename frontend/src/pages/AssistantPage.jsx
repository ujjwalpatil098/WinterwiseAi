import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Bot,
  Check,
  CloudOff,
  Copy,
  ExternalLink,
  MessageSquarePlus,
  RefreshCw,
  RotateCw,
  Send,
  Square,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import SafeMarkdown from '../components/assistant/SafeMarkdown';
import WinterIllustration from '../components/illustrations/WinterIllustration';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import { DEFAULT_LOCATION, OPEN_METEO_URL } from '../config/weatherConfig';
import { useAuth } from '../context/useAuth';
import {
  SUGGESTED_PROMPTS,
  getFollowUpPrompts,
  isAiConfigured,
  sendAssistantMessage,
} from '../services/assistantApi';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';
import { fetchWeatherForecast } from '../services/weatherApi';
import {
  formatLocationLabel,
  formatMetric,
  getWeatherInfo,
} from '../utils/weatherHelpers';

const MAX_HISTORY_ITEMS = 10;

export default function AssistantPage() {
  const { user } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATION);
  const [forecastState, setForecastState] = useState({
    requestKey: null,
    data: null,
    error: null,
  });
  const [retryTick, setRetryTick] = useState(0);

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const searchRequestIdRef = useRef(0);
  const searchAbortRef = useRef(null);
  const chatAbortRef = useRef(null);
  const chatListRef = useRef(null);

  const activeRequestKey = `${selectedLocation.latitude},${selectedLocation.longitude},${retryTick}`;
  const weatherLoading = forecastState.requestKey !== activeRequestKey;
  const weather =
    forecastState.requestKey === activeRequestKey ? forecastState.data : null;
  const error =
    forecastState.requestKey === activeRequestKey ? forecastState.error : null;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchWeatherForecast(selectedLocation.latitude, selectedLocation.longitude, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        setForecastState({ requestKey: activeRequestKey, data, error: null });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setForecastState({
          requestKey: activeRequestKey,
          data: null,
          error:
            err?.message ||
            'Unable to load weather context for the selected place.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedLocation.latitude, selectedLocation.longitude, activeRequestKey]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      chatAbortRef.current?.abort();
    };
  }, []);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    const el = chatListRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages.length, sending, scrollToBottom]);

  const handleChatScroll = () => {
    const el = chatListRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 48);
  };

  const handleRetryWeather = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  const handleSearchSubmit = async (event) => {
    event?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    const requestId = ++searchRequestIdRef.current;

    setSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const places = await searchPlaces(trimmed, { signal: controller.signal });
      if (requestId !== searchRequestIdRef.current) return;
      setSearchResults(places);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (requestId !== searchRequestIdRef.current) return;
      setSearchResults([]);
      setSearchError(
        'Could not search places in India right now. Please check your connection and retry.'
      );
    } finally {
      if (requestId === searchRequestIdRef.current) {
        setSearching(false);
      }
    }
  };

  const handleSelectLocation = (place) => {
    setSelectedLocation(place);
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
    setLocationNotice(null);
  };

  const handleClearResults = () => {
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Continuing with the selected place.'
      );
      return;
    }

    setLocating(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        let resolved = null;
        try {
          resolved = await reverseGeocode(lat, lon);
        } catch {
          resolved = null;
        }
        setLocating(false);
        setSelectedLocation(
          resolved
            ? { ...resolved, id: 'device-location' }
            : {
                id: 'device-location',
                name: 'Your Location',
                admin1: `${lat.toFixed(2)}°N`,
                country: `${lon.toFixed(2)}°E`,
                latitude: lat,
                longitude: lon,
              }
        );
        setSearchResults([]);
        setHasSearched(false);
        setSearchError(null);
      },
      (geoError) => {
        setLocating(false);
        setLocationNotice(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location permission was denied. Continuing with the selected place.'
            : 'Unable to determine your location right now. Continuing with the selected place.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const runPromptRequest = async (promptText, historyForApi) => {
    chatAbortRef.current?.abort();
    const controller = new AbortController();
    chatAbortRef.current = controller;

    setChatError(null);
    setLastFailedPrompt(null);
    setSending(true);

    try {
      const result = await sendAssistantMessage(
        {
          message: promptText,
          history: historyForApi.slice(-MAX_HISTORY_ITEMS),
          page: '/assistant',
          location: selectedLocation,
          weather,
          preferences: {
            temperatureUnit: 'C',
            signedIn: Boolean(user),
          },
        },
        { signal: controller.signal }
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.reply,
          isDemo: result.isDemo,
        },
      ]);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setChatError(
        err?.message ||
          'We could not reach the assistant right now. Please try again.'
      );
      setLastFailedPrompt(promptText);
    } finally {
      setSending(false);
    }
  };

  const submitPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;

    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    await runPromptRequest(trimmed, historyPayload);
  };

  const handleStop = () => {
    chatAbortRef.current?.abort();
    setSending(false);
  };

  const handleRegenerate = async () => {
    if (sending) return;
    const lastUserIdx = [...messages]
      .reverse()
      .findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;

    const actualIdx = messages.length - 1 - lastUserIdx;
    const lastUserText = messages[actualIdx].content;
    const trimmedMessages = messages.slice(0, actualIdx + 1);
    const historyPayload = trimmedMessages
      .slice(0, actualIdx)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages(trimmedMessages);
    await runPromptRequest(lastUserText, historyPayload);
  };

  const handleNewChat = () => {
    chatAbortRef.current?.abort();
    setSending(false);
    setMessages([]);
    setChatError(null);
    setLastFailedPrompt(null);
    setShowScrollBottom(false);
  };

  const handleCopy = async (msg) => {
    if (!navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === msg.id ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    submitPrompt(input);
  };

  const dynamicFollowUps = useMemo(() => {
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant');
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    return getFollowUpPrompts(lastAssistant?.content, lastUser?.content);
  }, [messages]);

  const aiConfigured = isAiConfigured();
  const conditionLabel = weather
    ? getWeatherInfo(weather.current?.weatherCode).label
    : null;

  return (
    <>
      <PageHeader
        title="AI Assistant"
        description="Ask winter weather, layering, and travel questions grounded in live Open-Meteo data."
        badge={aiConfigured ? 'AI Companion' : 'Demo Mode'}
        icon={Bot}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <LocationSearchBar
          selectedLocation={selectedLocation}
          isDefaultLocation={selectedLocation.id === DEFAULT_LOCATION.id}
          query={query}
          onQueryChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          results={searchResults}
          searching={searching}
          searchError={searchError}
          hasSearched={hasSearched}
          onSelectLocation={handleSelectLocation}
          onClearResults={handleClearResults}
          onUseMyLocation={handleUseMyLocation}
          locating={locating}
          locationNotice={locationNotice}
        />

        {/* Weather context status */}
        <Card padding="p-4 sm:p-5">
          {weatherLoading && (
            <div className="flex items-center gap-2.5 text-sm text-ink-muted" role="status">
              <RefreshCw
                className="h-4 w-4 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span>
                Loading live weather context for {selectedLocation.name}...
              </span>
            </div>
          )}

          {!weatherLoading && error && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink"
              role="alert"
            >
              <div className="flex items-center gap-2">
                <CloudOff className="h-4 w-4 text-amber shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRetryWeather}
              >
                Retry
              </Button>
            </div>
          )}

          {!weatherLoading && !error && weather && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="font-medium text-navy">
                Weather context:{' '}
                <span className="font-bold text-ink">
                  {formatLocationLabel(selectedLocation)}
                </span>{' '}
                — {formatMetric(weather.current?.temperature, '°C')} (Feels like{' '}
                {formatMetric(weather.current?.feelsLike, '°C')},{' '}
                {conditionLabel})
              </div>
              {!aiConfigured && (
                <span className="inline-flex items-center rounded-full bg-amber px-2.5 py-0.5 text-xs font-semibold text-ink">
                  Demo reply, not AI
                </span>
              )}
            </div>
          )}
        </Card>

        {/* Chat card */}
        <Card padding="p-5 sm:p-6" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
              Suggested Prompts
            </h2>
            {messages.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleNewChat}
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                New chat
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((prompt, idx) => {
              const promptKeys = [
                'prompt-wear',
                'prompt-rain',
                'prompt-pack',
                'prompt-travel',
                'hydration',
              ];
              return (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitPrompt(prompt)}
                  disabled={sending || weatherLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-frost-gray bg-snow px-3 py-1.5 text-left text-xs sm:text-sm font-medium text-ink hover:border-winter-blue hover:bg-ice-blue/40 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                >
                  <WinterIllustration
                    itemKey={promptKeys[idx]}
                    decorative
                    className="w-6 h-6 shrink-0"
                  />
                  <span>{prompt}</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <div
              ref={chatListRef}
              onScroll={handleChatScroll}
              className="min-h-[260px] max-h-[440px] overflow-y-auto rounded-2xl border border-frost-gray bg-snow p-4 space-y-3"
              aria-live="polite"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-ink-muted">
                  <WinterIllustration
                    itemKey="assistant-empty"
                    className="w-12 h-12 mb-3"
                  />
                  <p className="text-sm font-medium text-ink">
                    Ask a winter question for {selectedLocation.name}
                  </p>
                  <p className="mt-1 text-xs max-w-md">
                    Your message includes live Open-Meteo hourly and 7-day
                    context for the selected Indian place.
                  </p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isLastAssistant =
                    msg.role === 'assistant' && idx === messages.length - 1;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-winter-blue text-ink-light'
                            : 'bg-white border border-frost-gray text-ink shadow-xs'
                        }`}
                      >
                        {msg.isDemo && (
                          <div className="mb-2">
                            <span className="inline-flex items-center rounded-full bg-amber px-2 py-0.5 text-[11px] font-semibold text-ink">
                              Demo reply, not AI
                            </span>
                          </div>
                        )}

                        {msg.role === 'assistant' ? (
                          <SafeMarkdown text={msg.content} />
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        )}

                        {msg.role === 'assistant' && (
                          <div className="mt-2.5 pt-2 border-t border-frost-gray/70 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg)}
                              className="inline-flex items-center gap-1 hover:text-winter-blue cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue rounded"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                  <span className="text-emerald-700 font-medium">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {isLastAssistant && !sending && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                className="inline-flex items-center gap-1 hover:text-winter-blue cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue rounded"
                              >
                                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Regenerate</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-frost-gray bg-white px-4 py-3 text-sm text-ink-muted flex items-center gap-2.5 shadow-xs">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-winter-blue animate-bounce" />
                      <span className="h-2 w-2 rounded-full bg-winter-blue animate-bounce [animation-delay:150ms]" />
                      <span className="h-2 w-2 rounded-full bg-winter-blue animate-bounce [animation-delay:300ms]" />
                    </span>
                    <span>WinterWise is typing...</span>
                  </div>
                </div>
              )}
            </div>

            {showScrollBottom && (
              <button
                type="button"
                onClick={() => scrollToBottom('smooth')}
                aria-label="Scroll to latest message"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-navy text-ink-light px-3 py-1.5 text-xs font-semibold shadow-md hover:bg-winter-blue transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                Scroll to bottom
              </button>
            )}
          </div>

          {chatError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber/50 bg-amber/15 px-4 py-3 text-sm text-ink"
            >
              <span>{chatError}</span>
              {lastFailedPrompt && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => runPromptRequest(lastFailedPrompt, messages)}
                >
                  Retry
                </Button>
              )}
            </div>
          )}

          {messages.length > 0 && !sending && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-ink-muted">
                Follow-ups:
              </span>
              {dynamicFollowUps.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitPrompt(prompt)}
                  className="rounded-full border border-frost-gray bg-white px-3 py-1 text-xs font-medium text-navy hover:bg-ice-blue/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about winter weather in ${selectedLocation.name}...`}
              aria-label="Ask WinterWise AI"
              maxLength={500}
              className="flex-1 rounded-xl border border-frost-gray bg-snow px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
            />
            {sending ? (
              <Button type="button" variant="accent" onClick={handleStop}>
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                disabled={!input.trim() || weatherLoading}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Send
              </Button>
            )}
          </form>
        </Card>

        <div className="pt-2 text-xs text-ice-blue">
          Weather context provided by{' '}
          <a
            href={OPEN_METEO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
          >
            Open-Meteo
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          . Place search by{' '}
          <a
            href={OSM_ATTRIBUTION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
          >
            © OpenStreetMap contributors
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          .
        </div>
      </section>
    </>
  );
}
