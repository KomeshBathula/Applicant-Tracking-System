export default function PageHeading({ title, description, eyebrow, children }) {
    return (
        <div className="page-heading">
            <div>
                {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {children && <div className="page-heading-actions">{children}</div>}
        </div>
    );
}
