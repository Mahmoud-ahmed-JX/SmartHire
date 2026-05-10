using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Common.Exceptions
{
    public class AppValidationException : Exception
    {
        public IEnumerable<string> Errors { get; }
        public AppValidationException(IEnumerable<string> errors)
        : base("One or more validation errors occurred.") => Errors = errors;
        public AppValidationException(string error)
        : base(error) => Errors = new[] { error };
    }
}
