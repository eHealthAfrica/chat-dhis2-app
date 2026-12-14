import { useState } from 'react';
import { Button, Card, CircularLoader, InputField, NoticeBox } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import styles from './TableauSettings.module.css';
import { useTableauSettings, useSaveTableauSettings } from './hooks/useTableauSettings';

export const TableauSettings = () => {
    const { settings, isLoading, isError } = useTableauSettings();
    const saveSettings = useSaveTableauSettings();

    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [urlError, setUrlError] = useState('');
    const [saved, setSaved] = useState(false);

    const isInitialized = !isLoading;

    const currentUrl = url !== '' ? url : (settings?.url ?? '');
    const currentTitle = title !== '' ? title : (settings?.title ?? '');

    const handleUrlChange = (val: string) => {
        setUrl(val);
        setUrlError('');
        setSaved(false);
    };

    const handleTitleChange = (val: string) => {
        setTitle(val);
        setSaved(false);
    };

    const handleSave = async () => {
        const trimmedUrl = currentUrl.trim();
        if (!trimmedUrl) {
            setUrlError(i18n.t('Dashboard URL is required'));
            return;
        }
        try {
            new URL(trimmedUrl);
        } catch {
            setUrlError(i18n.t('Enter a valid URL (e.g. https://public.tableau.com/views/...)'));
            return;
        }

        await saveSettings.mutateAsync({
            url: trimmedUrl,
            title: currentTitle.trim() || 'Dashboard',
        });
        setSaved(true);
    };

    return (
        <div className={styles.container}>
            <div className={styles.pageHeader}>
                <h2>{i18n.t('Tableau Setup')}</h2>
                <p className={styles.pageDescription}>
                    {i18n.t(
                        'Configure a Tableau dashboard URL to display in the Dashboard section for all users.',
                    )}
                </p>
            </div>

            {isError && (
                <NoticeBox error title={i18n.t('Failed to load settings')}>
                    {i18n.t('Could not load existing Tableau settings.')}
                </NoticeBox>
            )}

            <Card>
                <div className={styles.cardInner}>
                    {isLoading ? (
                        <CircularLoader />
                    ) : (
                        <>
                            <div className={styles.fieldGroup}>
                                <InputField
                                    label={i18n.t('Dashboard URL')}
                                    helpText={i18n.t(
                                        'Paste the Tableau share or embed URL. Found under Share → Embed Code or Copy Link in Tableau.',
                                    )}
                                    placeholder="https://public.tableau.com/views/..."
                                    value={currentUrl}
                                    onChange={({ value }: { value: string }) => handleUrlChange(value)}
                                    error={!!urlError}
                                    validationText={urlError || undefined}
                                    disabled={!isInitialized || saveSettings.isLoading}
                                />
                                <InputField
                                    label={i18n.t('Display title')}
                                    helpText={i18n.t(
                                        'Optional. Shown as the page heading in the Dashboard view.',
                                    )}
                                    placeholder={i18n.t('Dashboard')}
                                    value={currentTitle}
                                    onChange={({ value }: { value: string }) => handleTitleChange(value)}
                                    disabled={!isInitialized || saveSettings.isLoading}
                                />
                            </div>

                            <div className={styles.actions}>
                                <Button
                                    primary
                                    loading={saveSettings.isLoading}
                                    disabled={saveSettings.isLoading}
                                    onClick={handleSave}
                                >
                                    {i18n.t('Save')}
                                </Button>
                            </div>

                            {saved && !saveSettings.isLoading && (
                                <div className={styles.feedbackWrapper}>
                                    <NoticeBox title={i18n.t('Settings saved')}>
                                        {i18n.t(
                                            'The Tableau dashboard URL has been saved. Users can now view it in the Dashboard section.',
                                        )}
                                    </NoticeBox>
                                </div>
                            )}

                            {saveSettings.isError && (
                                <div className={styles.feedbackWrapper}>
                                    <NoticeBox error title={i18n.t('Failed to save settings')}>
                                        {saveSettings.error instanceof Error
                                            ? saveSettings.error.message
                                            : i18n.t('Unknown error')}
                                    </NoticeBox>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
};
