import re
import unicodedata
from collections import defaultdict


def key(name):
    name = unicodedata.normalize('NFKC', name).casefold().replace('’', "'")
    return ' '.join(name.split()).strip(' :')


def index_names(rows):
    result = defaultdict(set)
    for row in rows:
        # Generic title incorrectly associates Hou-Ting with the Earth King.
        if row['qid']=='Q6107348' and key(row['name'])=='earth queen':
            continue
        result[key(row['name'])].add(row['qid'])
    return result


def resolve(name, names):
    candidates = names.get(key(name), set())
    if len(candidates) == 1:
        return next(iter(candidates)), 'candidate'
    return '', 'ambiguous' if candidates else 'unmatched'
