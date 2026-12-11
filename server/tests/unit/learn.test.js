const { parseTopic } = require('../../src/modules/learn/medlineplus');
const { toCard } = require('../../src/modules/learn/learn.service');

// Trimmed copy of a real MedlinePlus response: the summary is entity-encoded HTML.
const XML = `<?xml version="1.0"?><nlmSearchResult><list><document rank="0" url="https://medlineplus.gov/hypoglycemia.html">
<content name="title">&lt;span class="qt0"&gt;Hypoglycemia&lt;/span&gt;</content>
<content name="FullSummary">What is blood glucose?&lt;p&gt;Blood glucose is the main sugar in your blood.&lt;/p&gt;What is &lt;span class="qt0"&gt;hypoglycemia&lt;/span&gt;?&lt;p&gt;&lt;span class="qt0"&gt;Hypoglycemia&lt;/span&gt; means low glucose. It happens when glucose drops below what is healthy for you:&lt;/p&gt;&lt;ul&gt;&lt;li&gt;For many people with diabetes, this means lower than 70 mg/dL.&lt;/li&gt;&lt;/ul&gt;What are the symptoms of &lt;span class="qt0"&gt;hypoglycemia&lt;/span&gt;?&lt;p&gt;They may include:&lt;/p&gt;&lt;ul&gt;&lt;li&gt;Shaking&lt;/li&gt;&lt;li&gt;Sweating &amp;amp; chills&lt;/li&gt;&lt;/ul&gt;</content>
</document></list></nlmSearchResult>`;

describe('MedlinePlus parsing', () => {
  test('turns the encoded summary into plain-text sections', () => {
    const topic = parseTopic(XML);
    expect(topic.title).toBe('Hypoglycemia');
    expect(topic.url).toBe('https://medlineplus.gov/hypoglycemia.html');
    expect(topic.sections.map((s) => s.heading)).toEqual([
      'What is blood glucose?',
      'What is hypoglycemia?',
      'What are the symptoms of hypoglycemia?',
    ]);
    expect(topic.sections[2].bullets).toEqual(['Shaking', 'Sweating & chills']);
  });

  test('builds a card from the topic-specific section, never raw HTML', () => {
    const card = toCard('low', parseTopic(XML));
    expect(card.summary).toBe(
      'Hypoglycemia means low glucose. It happens when glucose drops below what is healthy for you: For many people with diabetes, this means lower than 70 mg/dL.',
    );
    expect(card.symptoms).toEqual(['Shaking', 'Sweating & chills']);
    expect(JSON.stringify(card)).not.toMatch(/<|&lt;/);
  });

  test('returns null when the response has no document', () => {
    expect(parseTopic('<nlmSearchResult><list></list></nlmSearchResult>')).toBeNull();
  });
});
