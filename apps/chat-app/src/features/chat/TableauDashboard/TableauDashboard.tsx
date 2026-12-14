import { Button, CircularLoader, NoticeBox } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import styles from './TableauDashboard.module.css';
import { useTableauSettings } from '../TableauSettings/hooks/useTableauSettings';

/**
 * Converts a Tableau Public profile/view URL to the embeddable /views/ format.
 * Input:  https://public.tableau.com/app/profile/{profile}/viz/{workbook}/{view}
 * Output: https://public.tableau.com/views/{workbook}/{view}?:showVizHome=no&:embed=true
 *
 * Non-matching URLs (e.g. already-embed or Tableau Server) are returned unchanged.
 */
function toTableauEmbedUrl(inputUrl: string): string {
    try {
        const url = new URL(inputUrl);
        const match = url.pathname.match(/^\/app\/profile\/[^/]+\/viz\/([^/]+)\/([^/?]+)/);
        if (url.hostname === 'public.tableau.com' && match) {
            const [, workbook, view] = match;
            return `https://public.tableau.com/views/${workbook}/${view}?:showVizHome=no&:embed=true`;
        }
    } catch {
        // invalid URL — let the iframe handle it
    }
    return inputUrl;
}

export const TableauDashboard = () => {
    const { settings, isLoading } = useTableauSettings();

    const title = settings?.title || i18n.t('Dashboard');
    const embedUrl = settings?.url ? toTableauEmbedUrl(settings.url) : null;

    return (
        <div className={styles.container}>
            <div className={styles.pageHeader}>
                <h2>{title}</h2>
                {settings?.url && (
                    <Button
                        secondary
                        small
                        onClick={() => window.open(settings.url, '_blank', 'noopener,noreferrer')}
                    >
                        {i18n.t('Open in new tab')}
                    </Button>
                )}
            </div>

            {isLoading ? (
                <div className={styles.loadingWrapper}>
                    <CircularLoader />
                </div>
            ) : !embedUrl ? (
                <div className={styles.emptyState}>
                    <NoticeBox title={i18n.t('No dashboard configured')}>
                        {i18n.t(
                            'A Tableau dashboard URL has not been set up yet. Admins can configure it under Settings → Tableau Setup.',
                        )}
                    </NoticeBox>
                </div>
            ) : (
                <div className={styles.iframeWrapper}>
                    <iframe
                        className={styles.iframe}
                        src={embedUrl}
                        title={title}
                        allowFullScreen
                    />
                </div>
            )}
        </div>
    );
};
