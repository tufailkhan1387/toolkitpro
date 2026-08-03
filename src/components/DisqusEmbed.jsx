import { useEffect, useRef, useState } from 'react';

/**
 * DisqusEmbed Component
 * Handles the injection and management of the Disqus embed script.
 * 
 * @param {Object} props
 * @param {string} props.shortname - The Disqus shortname
 * @param {string} props.identifier - Unique identifier for the page
 * @param {string} props.title - Title of the page
 * @param {string} props.url - Canonical URL of the page
 * @param {boolean} props.lazy - Whether to lazy load the comments
 * @param {boolean} props.requireLogin - Whether to require login (passed to config)
 * @param {Object} props.sso - SSO configuration object
 */
const DisqusEmbed = ({ shortname, identifier, title, url, lazy = true, requireLogin, sso }) => {
    const [isInView, setIsInView] = useState(!lazy);
    const containerRef = useRef(null);
    const [hasLoaded, setHasLoaded] = useState(false);

    // Lazy loading observer
    useEffect(() => {
        if (!lazy || isInView) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '200px' }
        );

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => observer.disconnect();
    }, [lazy, isInView]);

    // Load or Reset Disqus
    useEffect(() => {
        if (!isInView || !shortname) return;

        // Standardize config function
        const config = function () {
            this.page.identifier = identifier;
            this.page.url = url || window.location.href;
            this.page.title = title || document.title;

            if (requireLogin) {
                this.page.remote_auth_s3 = ''; // Placeholder or actual string if available
            }

            if (sso) {
                Object.assign(this.page, sso);
            }
        };

        if (window.DISQUS) {
            // If Disqus is already loaded, reset it with new config
            window.DISQUS.reset({
                reload: true,
                config: config
            });
        } else {
            // Load Disqus script
            if (!hasLoaded) {
                window.disqus_config = config;
                const script = document.createElement('script');
                script.src = `https://${shortname}.disqus.com/embed.js`;
                script.setAttribute('data-timestamp', +new Date());
                script.async = true;
                document.body.appendChild(script);
                setHasLoaded(true);
            }
        }

        // Cleanup not strictly possible with Disqus strictly, but we can prevent double injection with hasLoaded
    }, [isInView, shortname, identifier, title, url, requireLogin, sso, hasLoaded]);

    return (
        <div ref={containerRef} className="disqus-container min-h-[100px]">
            <div id="disqus_thread">
                {!hasLoaded && isInView && (
                    <div className="text-center py-8 text-[var(--muted)]">
                        Loading comments...
                    </div>
                )}
            </div>
            {!shortname && (
                <div className="text-red-500 text-sm p-4 border border-red-200 rounded">
                    Disqus shortname is missing.
                </div>
            )}
        </div>
    );
};

export default DisqusEmbed;
