import { LIMITS, PaperDocument } from './model';

export function heading(line: string) {
    const title = line.trim().replace(/^#{1,6}\s+/, '');
    if (!title || title.length > 100) return false;
    return /^#{1,6}\s+/.test(line.trim()) ||
        /^(?:\d+(?:\.\d+)*[.)]?\s+[A-Z][^.!?]*|abstract|introduction|background|related work|materials and methods|methods|methodology|results|discussion|conclusions?|limitations|references|acknowledg(?:e)?ments|appendix(?: [A-Z])?)$/i.test(title) ||
        (/^[A-Z][A-Z &-]{4,}$/.test(title));
}

export function paperSections(paper: PaperDocument) {
    const sections: {title:string; segments:PaperDocument['segments']}[] = [];
    let previous = '', size = 0, part = 1;
    for (const segment of paper.segments) {
        const title = /^Page \d+ · passage /.test(segment.section) ? 'Page ' + segment.page :
            /^Passage \d+$/.test(segment.section) ? 'Paper text' : segment.section;
        if (title !== previous || size + segment.text.length > LIMITS.context) {
            part = title === previous ? part + 1 : 1;
            sections.push({title:part === 1 ? title : title + ' · part ' + part, segments:[]});
            previous = title; size = 0;
        }
        sections[sections.length-1].segments.push(segment);
        size += segment.text.length;
    }
    return sections;
}
