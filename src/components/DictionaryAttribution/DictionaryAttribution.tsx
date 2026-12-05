import {FC} from 'react';
import {Linking, Text} from 'react-native';

import type {Attribution} from '../../features/dictionary/types';
import {colors} from '../../theme/colors';

const linkStyle = {
  color: colors.primary,
  textDecorationLine: 'underline',
} as const;

const open = (url: string) => {
  Linking.openURL(url).catch(() => undefined);
};

/**
 * Credit line for a definition. Wiktionary content is CC BY-SA: reusers must
 * credit the source, link back to it and to the license, and note changes.
 */
const DictionaryAttribution: FC<{attribution: Attribution}> = ({
  attribution,
}) => {
  const {sourceName, licenseName, licenseUrl, pageUrl} = attribution;
  return (
    <Text style={{fontSize: 12, color: colors.secondary, marginTop: 16}}>
      Adapted from{' '}
      {pageUrl ? (
        <Text
          style={linkStyle}
          onPress={() => open(pageUrl)}
          accessibilityRole="link">
          {sourceName}
        </Text>
      ) : (
        sourceName
      )}
      , licensed under{' '}
      <Text
        style={linkStyle}
        onPress={() => open(licenseUrl)}
        accessibilityRole="link">
        {licenseName}
      </Text>
      .
    </Text>
  );
};

export default DictionaryAttribution;
